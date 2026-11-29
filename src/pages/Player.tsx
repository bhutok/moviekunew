import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Info, LoaderCircle, PlayCircle, Layers, AlertTriangle, RefreshCw } from "lucide-react";
import { getPlaybackSources, type PlaybackSource } from "../services/stream";

export default function Player() {
  const { type = "movie", id = "" } = useParams();
  const nav = useNavigate();
  const location = useLocation();
  const title = (location.state as { title?: string } | null)?.title || "Tontonan";
  const videoRef = useRef<HTMLVideoElement>(null);
  const [sources, setSources] = useState<PlaybackSource[]>([]);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(""); setSources([]); setActive(0);
    getPlaybackSources(type === "series" ? "series" : "movie", decodeURIComponent(id), controller.signal)
      .then(items => { setSources(items); setLoading(false); })
      .catch(err => { if (err.name !== "AbortError") { setError(err.message || "Provider tidak dapat dihubungi."); setLoading(false); } });
    return () => controller.abort();
  }, [type, id, retryKey]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !sources[active]) return;
    video.load();
    const attempt = video.play();
    if (attempt) attempt.catch(() => undefined);
  }, [sources, active]);

  const retryNext = () => {
    if (active + 1 < sources.length) setActive(index => index + 1);
    else setError("Semua sumber yang tersedia gagal diputar. Coba lagi nanti.");
  };

  const mimeType = (src: PlaybackSource) =>
    src.type === "hls" ? "application/vnd.apple.mpegurl"
    : src.type === "webm" ? "video/webm"
    : src.type === "mkv" ? "video/x-matroska"
    : "video/mp4";

  return <section className="player-page">
    <button className="back-link" onClick={() => nav(-1)}><ArrowLeft /> Kembali ke detail</button>
    <div className="player-heading"><div><span className="eyebrow">MOVIEKU PLAYER</span><h1>{title}</h1><p className="muted">{type === "series" ? "Series" : "Film"} · {id}</p></div></div>
    <div className="player-stage">
      {loading ? <div className="player-empty"><LoaderCircle className="spin" size={48}/><h2>Mencari sumber tontonan…</h2><p>MovieKu sedang menghubungi providers. Mohon tunggu sebentar.</p></div>
      : sources.length && !error ? <video ref={videoRef} className="movie-video" controls playsInline autoPlay onError={retryNext}>
          <source src={sources[active].url} type={mimeType(sources[active])}/>
          Browser ini tidak mendukung format video tersebut.
        </video>
      : <div className="player-empty"><PlayCircle size={58}/><h2>{error || "Sumber tontonan tidak ditemukan"}</h2><p>Provider tidak dapat menemukan link tontonan untuk judul ini saat ini. Coba lagi nanti atau pilih judul lain.</p>{!loading && <button className="ghost-btn" onClick={() => setRetryKey(k => k + 1)}><RefreshCw size={16}/> Coba lagi</button>}</div>}
    </div>
    {sources.length > 0 && <div className="notice"><Layers size={18}/><span>Providers aktif · Sumber {active + 1} dari {sources.length}: <b>{sources[active].label}</b>. Jika gagal, MovieKu mencoba sumber berikutnya secara otomatis.</span></div>}
    <div className="notice"><Info size={17}/> Pemutaran menggunakan providers. HLS bergantung pada dukungan browser dan kebijakan CORS dari host video.</div>
    {error && <div className="notice error"><AlertTriangle size={17}/>{error}</div>}
  </section>;
}
