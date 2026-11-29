import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Play, Search, RefreshCw, Star, Clapperboard, Tv } from "lucide-react";
import { getCatalog, type CatalogItem } from "../services/catalog";
import MediaRow from "../components/MediaRow";

export default function Home() {
  const [movies, setMovies] = useState<CatalogItem[]>([]);
  const [series, setSeries] = useState<CatalogItem[]>([]);
  const [popular, setPopular] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const nav = useNavigate();
  const load = () => {
    setLoading(true); setError(""); const controller = new AbortController();
    Promise.all([getCatalog("movie", "top", 0, controller.signal), getCatalog("series", "top", 0, controller.signal), getCatalog("movie", "top", 20, controller.signal)])
      .then(([m, s, p]) => { setMovies(m); setSeries(s); setPopular(p); })
      .catch(e => { if (e.name !== "AbortError") setError(e instanceof Error ? e.message : "Gagal memuat katalog"); })
      .finally(() => setLoading(false));
    return () => controller.abort();
  };
  useEffect(() => load(), []);
  const hero = movies[0];
  const open = (item: CatalogItem) => nav(`/detail/${item.type}/${encodeURIComponent(item.id)}`);
  const rows = (items: CatalogItem[]) => items.map(m => ({ id: m.id, title: m.name, name: m.name, overview: m.description, poster_path: m.poster, backdrop_path: m.background, vote_average: Number(m.imdbRating) || 0, release_date: m.year, media_type: m.type === "series" ? "tv" as const : "movie" as const }));
  return <section className="page-section home-catalog">
    {hero && <section className="hero catalog-hero" style={{ backgroundImage: `linear-gradient(90deg,#09090b 0%,rgba(9,9,11,.88) 40%,rgba(9,9,11,.18) 100%),linear-gradient(0deg,#09090b,transparent 65%),url("${hero.background || hero.poster}")` }}>
      <div className="hero-copy"><span className="eyebrow"><i/> PILIHAN MOVIEKU</span><h1>{hero.name}</h1><div className="hero-facts"><span>{hero.year || "Film"}</span>{hero.imdbRating && <span><Star size={13} fill="currentColor"/> {hero.imdbRating}/10</span>}<span>Film pilihan</span></div><p>{hero.description}</p><div className="hero-actions"><button className="primary-btn" onClick={() => open(hero)}><Play size={17} fill="currentColor"/> Lihat Film</button><button className="ghost-btn" onClick={() => nav("/search")}><Search size={17}/> Cari film</button></div></div>
    </section>}
    <div className="catalog-welcome"><div><span className="eyebrow">TEMUKAN TONTONANMU</span><h2>Film dan series, semua di sini.</h2><p>Jelajahi judul populer dan temukan tontonan berikutnya.</p></div><button className="ghost-btn" onClick={load}><RefreshCw size={15}/> Refresh</button></div>
    {error && <div className="notice error">{error} — Periksa koneksi internet lalu coba refresh.</div>}
    {loading && <div className="loading-line">Memuat katalog film dan series…</div>}
    {!loading && !error && <>
      <MediaRow title="Film Populer" items={rows(movies)} onSelect={item => open(movies.find(m => m.id === String(item.id))!)} />
      <MediaRow title="Series Populer" items={rows(series)} onSelect={item => open(series.find(m => m.id === String(item.id))!)} />
      <MediaRow title="Pilihan Lainnya" items={rows(popular)} onSelect={item => open(popular.find(m => m.id === String(item.id))!)} />
    </>}
    <div className="catalog-foot"><Clapperboard size={17}/> <span>Katalog informasi film dari Cinemeta. Ketersediaan pemutaran bergantung pada sumber streaming yang kompatibel.</span></div>
  </section>;
}
