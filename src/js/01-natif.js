/* ═══ 14/12 : le pont vers l'appli des stores (Capacitor). natif() est vrai seulement dans l'appli Android / iPhone ;
   dans le navigateur, tout reste comme avant. Les fonctions du téléphone (rappels, note, place…) passeront par ici. ═══ */
const natif = () => { try { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); } catch (e) { return false; } };
if (natif()) document.documentElement.classList.add('natif');
