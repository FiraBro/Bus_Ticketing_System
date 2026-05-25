export const addHours = (base, h) => { const d = new Date(base); d.setHours(d.getHours() + h); return d; };
export const fmt = d => d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
export const fmtDate = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const sleep = ms => new Promise(r => setTimeout(r, ms));
