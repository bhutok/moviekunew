import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Puzzle, RefreshCw, Search, ArrowUpRight } from "lucide-react";
import { getProviders, type Provider } from "../services/providers";

export default function Providers() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("active");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const load = () => { setLoading(true); getProviders().then(setProviders).catch(e=>setError(e.message)).finally(()=>setLoading(false)); };
  useEffect(load, []);
  const shown = useMemo(() => providers.filter(p => (filter === "all" || (filter === "active" ? !p.disabled : p.disabled)) && p.display_name.toLowerCase().includes(query.toLowerCase())), [providers, filter, query]);
  return <section className="page-section"><div className="page-heading"><div><span className="eyebrow">CONTENT SOURCES</span><h1>Providers</h1><p>{providers.filter(p=>!p.disabled).length} provider aktif menurut manifest sumber.</p></div><button className="ghost-btn" onClick={load}><RefreshCw size={16}/> Refresh</button></div>
    <form className="search-large" onSubmit={e=>e.preventDefault()}><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari nama provider..."/></form>
    <div className="filter-pills">{[{id:"active",label:"Aktif"},{id:"disabled",label:"Nonaktif"},{id:"all",label:"Semua"}].map(x=><button key={x.id} className={filter===x.id?"selected":""} onClick={()=>setFilter(x.id)}>{x.label}</button>)}</div>
    {error&&<div className="notice error">{error}</div>}
    {loading ? <div className="provider-grid" aria-label="Memuat provider">{Array.from({length:6},(_,i)=><div className="provider-card provider-skeleton" key={i}><span className="skeleton-block skeleton-icon"/><span className="skeleton-copy"><i/><i/></span></div>)}</div> : <div className="provider-grid">{shown.map(p=><button className="provider-card provider-card-button" key={p.value} onClick={()=>navigate(`/providers/${p.value}`)}><div className="provider-icon"><Puzzle/></div><div><h3>{p.display_name}</h3><p>{p.type} · v{p.version}</p></div><span className={`provider-status ${p.disabled?"disabled":""}`}>{p.disabled?"Nonaktif":"Aktif"}</span><ArrowUpRight size={16}/></button>)}</div>}
    {!loading&&!shown.length&&<div className="empty-state">Provider tidak ditemukan.</div>}
    <p className="settings-hint">Status aktif mengikuti manifest provider upstream; ini belum menjamin situs sumber dapat diakses atau stream kompatibel dengan browser.</p>
  </section>;
}
