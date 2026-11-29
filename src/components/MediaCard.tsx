import { useState } from "react";
import { Bookmark, Play } from "lucide-react";
import type { Media, MediaType, WatchItem } from "../types/media";

const mediaTitle = (m: Media) => m.title || m.name || "Untitled";
const mediaYear = (m: Media) => (m.release_date || m.first_air_date || "").slice(0, 4);
const poster = (p: string | null) => p && p.startsWith("http") ? p : "";

export default function MediaCard({ item, onOpen, onToggle, saved }: { item: Media; onOpen: () => void; onToggle?: () => void; saved?: boolean }) {
  const [posterFailed, setPosterFailed] = useState(!poster(item.poster_path));
  const type = (item.media_type || "movie") as MediaType;
  const watch: WatchItem = { id: item.id, mediaType: type, title: mediaTitle(item), poster: item.poster_path, backdrop: item.backdrop_path, addedAt: Date.now() };

  return <article className="media-card group">
    <button className="poster-button" onClick={onOpen} aria-label={`Open ${watch.title}`}>
      {!posterFailed && <img loading="lazy" src={poster(item.poster_path)} alt={watch.title} onError={() => setPosterFailed(true)} />}
      {posterFailed && <span className="poster-fallback" aria-label="Poster tidak tersedia">🎬</span>}
      <span className="poster-overlay"><Play fill="currentColor" size={25} /></span>
    </button>
    <div className="card-meta"><div className="min-w-0"><h3 title={watch.title}>{watch.title}</h3><p>{mediaYear(item) || "—"} <span>·</span> {type === "tv" ? "Series" : "Movie"}</p></div>
      {onToggle && <button className={`icon-btn tiny ${saved ? "saved" : ""}`} onClick={onToggle} title={saved ? "Remove from watchlist" : "Add to watchlist"}><Bookmark size={16} fill={saved ? "currentColor" : "none"} /></button>}
    </div>
  </article>;
}
