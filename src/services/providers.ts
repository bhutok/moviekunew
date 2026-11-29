export interface Provider {
  display_name: string;
  value: string;
  version: string;
  icon?: string;
  type: string;
  disabled: boolean;
}

export interface ProviderModuleStatus {
  catalog: boolean;
  posts: boolean;
  meta: boolean;
  stream: boolean;
  episodes: boolean;
}

const ROOT = "/providers";

export async function getProviders(): Promise<Provider[]> {
  const response = await fetch(`${ROOT}/manifest.json`, { cache: "no-cache" });
  if (!response.ok) throw new Error(`Provider manifest gagal dimuat (${response.status})`);
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw new Error("Format provider manifest tidak valid");
  return data as Provider[];
}

export async function getProviderModules(value: string): Promise<ProviderModuleStatus> {
  const names = ["catalog", "posts", "meta", "stream", "episodes"] as const;
  const checks = await Promise.all(names.map(async name => {
    try {
      const response = await fetch(`${ROOT}/dist/${encodeURIComponent(value)}/${name}.js`, { method: "HEAD" });
      return response.ok;
    } catch { return false; }
  }));
  return Object.fromEntries(names.map((name, index) => [name, checks[index]])) as unknown as ProviderModuleStatus;
}

export async function getProviderModuleSource(value: string, module: string): Promise<string> {
  if (!/^[a-zA-Z0-9_-]+$/.test(value) || !["catalog", "posts", "meta", "stream", "episodes"].includes(module)) {
    throw new Error("Provider/module tidak valid");
  }
  const response = await fetch(`${ROOT}/dist/${value}/${module}.js`);
  if (!response.ok) throw new Error(`Modul ${module} tidak tersedia untuk provider ini`);
  return response.text();
}
