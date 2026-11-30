import './style.css';
import jsQR from 'jsqr';
window.jsQR = jsQR;
const base = import.meta.env.BASE_URL;
const s = document.createElement('script');
s.src = base + 'app.js';
document.body.appendChild(s);
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register(base + 'sw.js').catch(() => {});
}
