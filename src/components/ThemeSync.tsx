import {useEffect} from "react";
export default function ThemeSync(){useEffect(()=>{try{const value=JSON.parse(localStorage.getItem("movieku:settings")||"{}");document.documentElement.style.setProperty("--accent",value.accent||"#ff5a4e")}catch{}},[]);return null}
