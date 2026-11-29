export interface PlaybackSource {
  label: string;
  url: string;
  type: "hls" | "mp4" | "webm" | "mkv";
}

interface ProviderManifest {
  display_name: string;
  value: string;
  version: string;
  type: string;
  disabled: boolean;
}

interface WebstreamrSource {
  url?: string;
  name?: string;
  quality?: string;
}

interface WebstreamrResponse {
  streams?: WebstreamrSource[];
}

// Proxy helper — menghindari CORS lewat worker
function proxyUrl(url: string): string {
  return `/api/proxy?url=${encodeURIComponent(url)}`;
}

// Ambil stream dari webstreamr.hayd.uk menggunakan IMDB ID
// Mendukung film dan series (dengan season/episode)
async function getWebstreamrSources(
  imdbId: string,
  type: "movie" | "series",
  season?: string,
  episode?: string,
  signal?: AbortSignal
): Promise<PlaybackSource[]> {
  const config = encodeURIComponent(
    JSON.stringify({
      multi: "on",
      al: "on",
      de: "on",
      es: "on",
      fr: "on",
      hi: "on",
      it: "on",
      mx: "on",
      mediaFlowProxyUrl: "",
      mediaFlowProxyPassword: "",
    })
  );
  const suffix = type === "series" && season && episode
    ? `:${season}:${episode}`
    : "";
  const targetUrl = `https://webstreamr.hayd.uk/${config}/stream/${type}/${imdbId}${suffix}.json`;

  const response = await fetch(proxyUrl(targetUrl), {
    signal,
    headers: { Accept: "application/json" },
  });

  if (!response.ok) throw new Error(`Webstreamr gagal (${response.status})`);

  const data = await response.json() as WebstreamrResponse;
  if (!Array.isArray(data.streams)) return [];

  return data.streams.flatMap((s) => {
    if (!s.url) return [];
    const url = s.url;
    const name = s.name || "WebStreamer";
    const qualityMatch = name.match(/(\d{3,4})p/);
    const quality = qualityMatch ? qualityMatch[1] + "p" : "";
    const label = quality ? `${name} · ${quality}` : name;

    // Tentukan tipe berdasarkan URL
    const urlLower = url.toLowerCase();
    const mediaType: PlaybackSource["type"] = urlLower.includes(".m3u8")
      ? "hls"
      : urlLower.includes(".webm")
      ? "webm"
      : urlLower.includes(".mkv")
      ? "mkv"
      : "mp4";

    return [{ label, url, type: mediaType }];
  });
}

// Muat manifest provider dan kembalikan yang aktif
async function getActiveProviders(signal?: AbortSignal): Promise<ProviderManifest[]> {
  const response = await fetch("/providers/manifest.json", {
    cache: "no-cache",
    signal,
  });
  if (!response.ok) return [];
  const data = await response.json() as unknown;
  if (!Array.isArray(data)) return [];
  return (data as ProviderManifest[]).filter((p) => !p.disabled);
}

// Ambil stream dari provider yang mendukung IMDB ID langsung (via dist JS module)
async function getProviderSources(
  providerValue: string,
  imdbId: string,
  type: "movie" | "series",
  signal?: AbortSignal
): Promise<PlaybackSource[]> {
  try {
    // Muat stream.js provider sebagai modul dinamis
    const mod = await import(
      /* @vite-ignore */ `/providers/dist/${providerValue}/stream.js`
    );
    if (typeof mod.getStream !== "function") return [];

    // Buat providerContext minimal yang kompatibel di browser
    const axiosCompat = Object.assign(
      async (urlOrConfig: string | { url?: string; headers?: Record<string, string>; signal?: AbortSignal }) => {
        const url = typeof urlOrConfig === "string" ? urlOrConfig : urlOrConfig.url || "";
        const headers = typeof urlOrConfig === "object" ? urlOrConfig.headers || {} : {};
        const res = await fetch(proxyUrl(url), { signal, headers });
        const text = await res.text();
        return { data: text, status: res.status };
      },
      {
        get: async (url: string, config?: { headers?: Record<string, string>; signal?: AbortSignal }) => {
          const res = await fetch(proxyUrl(url), { signal, headers: config?.headers || {} });
          const text = await res.text();
          return { data: text, status: res.status };
        },
      }
    );

    // cheerio stub — hanya tersedia jika provider mem-bundle cheerio sendiri
    // Provider yang di-bundle sudah include cheerio dalam dist/stream.js mereka
    const providerContext = {
      axios: axiosCompat,
      Aes: null,
      commonHeaders: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      cheerio: (typeof window !== "undefined" && (window as any).__cheerio) || undefined,
      openWebView: undefined,
    };

    const streams = await mod.getStream({
      link: imdbId,
      type,
      signal,
      providerContext,
    });

    if (!Array.isArray(streams)) return [];

    return streams.flatMap((s: { link?: string; server?: string; type?: string }) => {
      if (!s.link) return [];
      const urlLower = s.link.toLowerCase();
      const mediaType: PlaybackSource["type"] = urlLower.includes(".m3u8")
        ? "hls"
        : urlLower.includes(".webm")
        ? "webm"
        : s.type === "mkv" || urlLower.includes(".mkv")
        ? "mkv"
        : "mp4";
      return [{ label: s.server || providerValue, url: s.link, type: mediaType }];
    });
  } catch {
    return [];
  }
}

// Entry point utama: coba webstreamr dulu (cepat, langsung pakai IMDB ID),
// lalu fallback ke provider lain dari manifest
export async function getPlaybackSources(
  type: "movie" | "series",
  id: string,
  signal?: AbortSignal
): Promise<PlaybackSource[]> {
  const errors: string[] = [];

  // 1. Coba webstreamr — paling handal untuk IMDB ID
  try {
    const webstreamrSources = await getWebstreamrSources(id, type, undefined, undefined, signal);
    if (webstreamrSources.length > 0) return webstreamrSources;
  } catch (e) {
    errors.push(`Webstreamr: ${e instanceof Error ? e.message : String(e)}`);
  }

  // 2. Fallback: coba provider aktif dari manifest (hanya yg type "embed" atau mudah)
  try {
    const providers = await getActiveProviders(signal);
    // Prioritaskan provider yang mendukung IMDB ID langsung tanpa scraping berat
    const embedProviders = providers.filter((p) =>
      ["autoEmbed", "torrentio", "primeMirror", "netflixMirror", "showbox"].includes(p.value)
    );

    for (const provider of embedProviders) {
      if (signal?.aborted) break;
      try {
        const sources = await getProviderSources(provider.value, id, type, signal);
        if (sources.length > 0) return sources;
      } catch {
        // lanjut ke provider berikutnya
      }
    }
  } catch {
    // ignore
  }

  throw new Error(
    errors.length
      ? `Sumber tontonan tidak ditemukan. ${errors.join("; ")}`
      : "Sumber tontonan tidak tersedia saat ini. Coba lagi nanti."
  );
}
