import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search as SearchIcon, Clock3, X } from "lucide-react";
import { searchCatalog, type CatalogItem } from "../services/catalog";
import { storage } from "../lib/storage";
import MediaCard from "../components/MediaCard";

export default function Search() {
  const [params, setParams] = useSearchParams(); const [query,setQuery]=useState(params.get("q")||"");
  const [results,setResults]=useState<CatalogItem[]>([]); const [loading,setLoading]=useState(false); const [error,setError]=useState("");
  const [history,setHistory]=useState<string[]>(()=>storage.getHistory()); const nav=useNavigate();
  useEffect(()=>setQuery(params.get("q")||""),[params]);
  useEffect(()=>{const term=params.get("q")||"";if(!term){setResults([]);return}const c=new AbortController();setLoading(true);setError("");searchCatalog(term,c.signal).then(setResults).catch(e=>{if(e.name!=="AbortError")setError(e.message)}).finally(()=>setLoading(false));return()=>c.abort()},[params]);
  const submit=(v:string)=>{const term=v.trim();setParams(term?{q:term}:{});if(term){const next=[term,...history.filter(x=>x.toLowerCase()!==term.toLowerCase())].slice(0,10);setHistory(next);storage.setHistory(next)}};
  return <section className="page-section"><div className="page-heading"><div><span className="eyebrow">JELAJAHI KATALOG</span><h1>Cari Film & Series</h1><p>Temukan judul film atau serial favoritmu.</p></div></div>
    <form className="search-large" onSubmit={e=>{e.preventDefault();submit(query)}}><SearchIcon/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari judul film atau series…"/><button type="submit">Cari</button></form>
    {history.length>0&&<div className="history"><h3><Clock3 size={14}/> Pencarian terakhir <button className="history-clear" onClick={()=>{setHistory([]);storage.setHistory([])}} type="button">Hapus riwayat</button></h3>{history.map(term=><button key={term} type="button" onClick={()=>{setQuery(term);submit(term)}}>{term}<span><X size={12}/></span></button>)}</div>}
    {error&&<div className="notice error">{error}</div>}{loading&&<div className="loading-line">Mencari film…</div>}
    {!loading&&results.length>0&&<><div className="section-head results-head"><h2>Hasil pencarian</h2><span>{results.length} judul</span></div><div className="media-grid">{results.map(m=><MediaCard key={`${m.type}-${m.id}`} item={{id:m.id,title:m.name,name:m.name,overview:m.description,poster_path:m.poster,backdrop_path:m.background,vote_average:Number(m.imdbRating)||0,release_date:m.year,media_type:m.type==="series"?"tv":"movie"}} onOpen={()=>nav(`/detail/${m.type}/${encodeURIComponent(m.id)}`)}/>)}</div></>}
    {!loading&&params.get("q")&&!results.length&&!error&&<div className="empty-state">Tidak ada judul yang cocok. Coba kata kunci lain.</div>}
  </section>;
}
