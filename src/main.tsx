import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ThemeSync from "./components/ThemeSync";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Watchlist from "./pages/Watchlist";
import Downloads from "./pages/Downloads";
import Settings from "./pages/Settings";
import Details from "./pages/Details";
import Player from "./pages/Player";
import NotFound from "./pages/NotFound";
import "./styles.css";

function App() {
  return <BrowserRouter><ThemeSync /><Routes><Route element={<Layout />}><Route index element={<Home />} /><Route path="search" element={<Search />} /><Route path="detail/:type/:id" element={<Details />} /><Route path="watch/:type/:id" element={<Player />} /><Route path="watchlist" element={<Watchlist />} /><Route path="downloads" element={<Downloads />} /><Route path="settings" element={<Settings />} /><Route path="*" element={<NotFound />} /></Route></Routes></BrowserRouter>;
}

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(error => console.warn("Service worker registration failed:", error)));
}

ReactDOM.createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
