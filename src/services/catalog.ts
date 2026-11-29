export type CatalogType = "movie" | "series";
export interface CatalogItem {
  id: string; type: CatalogType; name: string; poster: string; background: string;
  description: string; year: string; imdbRating: string; genres: string[];
}
interface CinemetaMeta { id: string; type?: string; name?: string; poster?: string; background?: string; description?: string; year?: string | number; imdbRating?: string; genres?: string[]; }
interface CatalogResponse { metas?: CinemetaMeta[]; }
const API = "https://v3-cinemeta.strem.io";
const mapItem = (m: CinemetaMeta, type: CatalogType): CatalogItem => ({
  id: m.id, type, name: m.name || "Tanpa judul", poster: m.poster || "", background: m.background || m.poster || "",
  description: m.description || "Sinopsis belum tersedia.", year: String(m.year || ""), imdbRating: m.imdbRating || "",
  genres: Array.isArray(m.genres) ? m.genres : [],
});
export async function getCatalog(type: CatalogType, catalog = "top", skip = 0, signal?: AbortSignal): Promise<CatalogItem[]> {
  const url = `${API}/catalog/${type === "series" ? "series" : "movie"}/${catalog}/skip=${skip}.json`;
  const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Katalog gagal dimuat (${res.status})`);
  const data = await res.json() as CatalogResponse;
  return (data.metas || []).map(item => mapItem(item, type));
}
export async function searchCatalog(query: string, signal?: AbortSignal): Promise<CatalogItem[]> {
  const q = encodeURIComponent(query.trim());
  const [movies, series] = await Promise.all(["movie", "series"].map(async t => {
    const res = await fetch(`${API}/catalog/${t}/top/search=${q}.json`, { signal, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error("Pencarian film gagal dimuat");
    const data = await res.json() as CatalogResponse;
    return (data.metas || []).map(item => mapItem(item, t as CatalogType));
  }));
  return [...movies, ...series];
}
export async function getMeta(type: CatalogType, id: string, signal?: AbortSignal): Promise<CatalogItem> {
  const res = await fetch(`${API}/meta/${type === "series" ? "series" : "movie"}/${encodeURIComponent(id)}.json`, { signal });
  if (!res.ok) throw new Error("Detail film tidak ditemukan");
  const data = await res.json() as { meta?: CinemetaMeta };
  if (!data.meta) throw new Error("Detail film tidak tersedia");
  return mapItem(data.meta, type);
}
