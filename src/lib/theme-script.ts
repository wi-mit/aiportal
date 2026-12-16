/**
 * Inline bootstrap for first paint. Logic must stay in sync with resolve-theme-mode.ts.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var m=localStorage.getItem("theme-mode")||localStorage.getItem("theme")||"light";var t=m;if(m==="auto"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}var el=document.documentElement;if(t==="dark"){el.classList.add("dark");el.setAttribute("data-color-scheme","dark");}else{el.classList.remove("dark");el.setAttribute("data-color-scheme","light");}}catch(e){}})();`;