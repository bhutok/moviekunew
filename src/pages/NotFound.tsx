import { Link } from "react-router-dom";
import { Clapperboard, Home } from "lucide-react";

export default function NotFound() {
  return <section className="not-found-page"><div className="not-found-code">404</div><Clapperboard size={34} className="not-found-icon"/><h1>Halaman tidak ditemukan</h1><p>Sepertinya halaman yang kamu cari tidak tersedia atau alamatnya sudah berubah.</p><Link className="primary-btn" to="/"><Home size={16}/> Kembali ke Home</Link></section>;
}
