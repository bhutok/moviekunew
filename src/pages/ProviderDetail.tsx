import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Circle, ExternalLink, Puzzle } from "lucide-react";
import { getProviderModules, getProviders, type Provider, type ProviderModuleStatus } from "../services/providers";

export default function ProviderDetail(){
  const {id=""}=useParams(); const nav=useNavigate(); const [provider,setProvider]=useState<Provider|null>(null); const [modules,setModules]=useState<ProviderModuleStatus|null>(null); const [error,setError]=useState("");
  useEffect(()=>{let live=true; Promise.all([getProviders(),getProviderModules(id)]).then(([list,status])=>{if(!live)return;setProvider(list.find(p=>p.value===id)||null);setModules(status)}).catch(e=>live&&setError(e.message));return()=>{live=false}},[id]);
  if(error)return <section className="page-section"><button className="back-link" onClick={()=>nav(-1)}><ArrowLeft/> Kembali</button><div className="notice error">{error}</div></section>;
  if(!provider)return <div className="loading-line">Memuat detail provider...</div>;
  const rows: [keyof ProviderModuleStatus,string][]=[["catalog","Katalog kategori"],["posts","Daftar film & pencarian"],["meta","Metadata/detail"],["stream","Sumber streaming"],["episodes","Daftar episode"]];
  return <section className="page-section"><button className="back-link" onClick={()=>nav(-1)}><ArrowLeft size={17}/> Semua providers</button><div className="page-heading"><div><span className="eyebrow">PROVIDER EXTENSION</span><h1>{provider.display_name}</h1><p>{provider.type} · versi {provider.version} · ID: <code>{provider.value}</code></p></div><div className="provider-icon"><Puzzle/></div></div>
    <div className="settings-group"><div className="settings-title"><Puzzle/><div><h2>Modul provider</h2><p>File modul yang tersedia dalam bundle yang disertakan.</p></div></div>{rows.map(([key,label])=><div className="setting-row" key={key}><span><b>{label}</b><small>{key}.js</small></span>{modules?.[key]?<span className="provider-status"><CheckCircle2 size={14}/> Tersedia</span>:<span className="provider-status disabled"><Circle size={14}/> Tidak tersedia</span>}</div>)}</div>
    <div className="notice">Modul provider asli sudah dibawa sebagai source bundle. Eksekusinya membutuhkan runtime sandbox web dan gateway HTTP yang aman. Keberadaan file modul saja belum berarti katalog/stream berhasil dijalankan di browser.</div>
    <button className="ghost-btn" onClick={()=>window.open("https://github.com/B7ByteMe/valorafilm-providers","_blank","noopener")}><ExternalLink size={15}/> Dokumentasi provider</button>
  </section>;
}
