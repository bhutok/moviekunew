import { ChevronRight } from "lucide-react";
import type { Media } from "../types/media";
import MediaCard from "./MediaCard";
export default function MediaRow({title,items,onSelect}:{title:string;items:Media[];onSelect:(m:Media)=>void}){if(!items.length)return null;return <section className="media-section"><div className="section-head"><h2>{title}</h2></div><div className="media-row">{items.map(m=><MediaCard key={`${m.media_type||"movie"}-${m.id}`} item={m} onOpen={()=>onSelect(m)}/>)}</div></section>}
