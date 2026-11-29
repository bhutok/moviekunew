import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Bookmark, Download, Home, Search, Settings as SettingsIcon, Clapperboard } from "lucide-react";
import { useEffect, useState } from "react";

const links = [{ to: "/", label: "Home", icon: Home }, { to: "/search", label: "Search", icon: Search }, { to: "/watchlist", label: "Watchlist", icon: Bookmark }, { to: "/downloads", label: "Downloads", icon: Download }, { to: "/settings", label: "Settings", icon: SettingsIcon }];

export default function Layout() {
  const [query, setQuery] = useState("");
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(() => {
    setQuery(loc.pathname === "/search" ? new URLSearchParams(loc.search).get("q") || "" : "");
  }, [loc.pathname, loc.search]);

  return <div className="app-shell"><aside className="sidebar"><NavLink to="/" className="brand"><img src="/movieku-logo.svg" onError={e => { e.currentTarget.style.display = "none"; }} /><span>MOVIE<span>KU</span></span></NavLink><div className="side-label">MENU</div><nav>{links.map(({ to, label, icon: Icon }) => <NavLink end={to === "/"} key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}><Icon size={19} />{label}</NavLink>)}</nav><div className="sidebar-bottom"><p className="side-foot">MovieKu Web <span>v2.0</span></p></div></aside>
    <main className="main-area"><header className="topbar"><div className="mobile-brand"><Clapperboard size={23} /><b>MOVIE<span>KU</span></b></div><form className="top-search" onSubmit={e => { e.preventDefault(); nav(`/search${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`); }}><Search size={17} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari film atau series..." /><kbd>ENTER</kbd></form><button className="avatar" onClick={() => nav("/settings")}>M</button></header><div key={loc.pathname + loc.search} className="page-content"><Outlet /></div></main><nav className="mobile-nav">{links.map(({ to, label, icon: Icon }) => <NavLink end={to === "/"} key={to} to={to}><Icon size={20} /><span>{label}</span></NavLink>)}</nav></div>;
}
