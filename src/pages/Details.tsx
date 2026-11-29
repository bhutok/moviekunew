import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Play, Star, Bookmark } from "lucide-react";
import { getMeta, type CatalogItem } from "../services/catalog";
import type { WatchItem } from "../types/media";
import { useLocalStorage } from "../hooks/useLocalStorage";
export default function Details(){
 const {type="movie",id=""}=useParams();const nav=useNavigate();const [item,setItem]=useState<CatalogItem|null>(null);const [error,setError]=useState("");const [saved,setSaved]=useLocalStorage<WatchItem[]>("watchlist",[]);
 useEffect(()=>{const c=new AbortController();getMeta(type==="series"?"series":"movie",decodeURIComponent(id),c.signal).then(setItem).catch(e=>{if(e.name!=="AbortError")setError(e.message)});return()=>c.abort()},[type,id]);
 if(error)return <section className="page-section"><button className="back-link" onClick={()=>nav(-1)}><ArrowLeft/> Kembali</button><div className="notice error">{error}</div></section>;
 if(!item)return <div className="loading-line">Memuat detail tontonan…</div>;
 const mediaType=item.type==="series"?"tv":"movie"; const isSaved=saved.some(x=>String(x.id)===item.id&&x.mediaType===mediaType);
 return <section className="detail-page"><div className="detail-hero" style={{backgroundImage:`linear-gradient(90deg,#09090b 0%,rgba(9,9,11,.78) 60%,rgba(9,9,11,.38)),linear-gradient(0deg,#09090b,transparent 70%),url("${item.background}")`}}><button className="back-link" onClick={()=>nav(-1)}><ArrowLeft size={17}/> Kembali</button><div className="detail-content"><img className="detail-poster" src={item.poster} alt={item.name}/><div className="detail-copy"><span className="eyebrow">{item.type==="series"?"SERIES":"FILM"} · MOVIEKU</span><h1>{item.name}</h1><div className="hero-facts"><span>{item.year}</span>{item.imdbRating&&<span><Star size={13} fill="currentColor"/> {item.imdbRating}/10</span>}<span>{item.type==="series"?"Series":"Movie"}</span></div><div className="chips">{item.genres.map(g=><span key={g}>{g}</span>)}</div><p className="detail-overview">{item.description}</p><div className="hero-actions"><button className="primary-btn" onClick={()=>nav(`/watch/${item.type}/${encodeURIComponent(item.id)}`,{state:{title:item.name,poster:item.poster}})}><Play size={17} fill="currentColor"/> Tonton sekarang</button><button className="ghost-btn" onClick={()=>setSaved(isSaved?saved.filter(x=>String(x.id)!==item.id||x.mediaType!==mediaType):[{id:item.id,mediaType,title:item.name,poster:item.poster||null,backdrop:item.background||null,addedAt:Date.now()},...saved])}><Bookmark size={16} fill={isSaved?"currentColor":"none"}/>{isSaved?"Tersimpan":"Watchlist"}</button></div></div></div></div></section>
}
