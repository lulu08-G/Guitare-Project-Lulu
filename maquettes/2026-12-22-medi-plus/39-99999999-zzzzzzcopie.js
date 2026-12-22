/* ═══ PRENDRE LA FICHE DE QUELQU'UN (demande de Lucas, 22/12) ═══
   « Ajouter à mon carnet » : si la fiche a un rythme, Médi demande si on le prend (ses flèches et, entre amis, son enregistrement au micro).
   Ses autres prises ne viennent jamais. Sa photo de pochette non plus : Médi le dit. Préfixe cpy. */
const cpyFl = s => (s.parts || []).some(p => rhHas(p.rhythm) || (p.rhs || []).some(x => x && rhHas(x.r)));
const cpyMic = () => cur && cur._ko ? (cur.parts || []).map(p => p.rec && String(p.rec.mediaId || '').startsWith('ko:') ? p.rec : null) : [];
const cpyPh = s => `La photo de sa pochette reste chez ${esc(koPs(KO.from))}, je mets ${moCvPick(Object.assign({t: s.title, a: s.artist}, s.song || {})).u ? 'celle de l’album' : 'la mienne'}.`;
{ const _a = koAdd; koAdd = async function () {
  const src = KO.sheet; if (!src) return; const fl = cpyFl(src), mic = cpyMic().some(Boolean), ph = !!src._ph;
  if (!fl && !mic) { await cpyGo(1, _a); return; }
  dpOpen('cpy', `<div class="ko-say">${mediSVG('curieuse', {size: 48, anim: 'blink'})}<p><b>Tu prends aussi son rythme\u00a0?</b>${ph ? ' ' + cpyPh(src) : ''}</p></div>
    <button type="button" class="ko-row" onclick="cpyPick(1)"><span class="k">${CPY_IC[1]}</span><span><b>Avec son rythme</b><small>${fl && mic ? 'Ses flèches et son enregistrement' : mic ? 'Son enregistrement au micro' : 'Ses flèches'}</small></span>${dsIc('rt', 14)}</button>
    <button type="button" class="ko-row" onclick="cpyPick(0)"><span class="k">${CPY_IC[0]}</span><span><b>Sans son rythme</b><small>Juste ses accords, tu mets le tien</small></span>${dsIc('rt', 14)}</button>
    ${(cur && cur._ko && (cur.media || []).length) ? `<p class="ko-tn">Ses autres prises restent chez ${esc(koPs(KO.from))}.</p>` : ''}`, 'ko-sheet cpy-ov');
  cpyPick = async r => { dpClose($('cpy')); await cpyGo(r, _a); };
}; }
var cpyPick = () => {};
const CPY_IC = ['<svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="14" height="14" rx="3.5"/><path d="M7.7 3v14M12.3 3v14M3 8h14M3 12.6h14"/></svg>',
  '<svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.5" y="3.5" width="17" height="13" rx="3.5"/><path d="M7 7v6M5 11.2 7 13l2-1.8M13 13V7M11 8.8 13 7l2 1.8"/></svg>'];
async function cpyGo(r, add) {
  const src = KO.sheet, s = JSON.parse(JSON.stringify(src)), ph = !!s._ph; let rate = 0; delete s._ph;
  if (!r) (s.parts || []).forEach(p => { p.rhythm = null; delete p.rhs; delete p.rhK; delete p.rhAuto; });
  else { const L = cpyMic(); for (let i = 0; i < L.length; i++) { const t = L[i], p = s.parts[i]; if (!t || !p) continue; const b = await DB.get('media', t.mediaId), id = uid();
    if (b && b.blob && await mediaPut({id, blob: b.blob, type: b.blob.type})) p.rec = {mediaId: id, start: t.start, end: t.end, dur: t.dur, at: t.at, de: s.de || koPs(KO.from)};   /* de : son rythme à lui, jamais compté ni repartagé comme le mien */ else rate++; } }
  KO.sheet = s; const _t = toast; let dit = null;
  try { toast = (m, e, u) => { dit = u; }; await add(); } finally { toast = _t; KO.sheet = src; }
  if (dit) toast(`Elle est dans ton carnet. ${rate ? 'Son enregistrement n’est pas venu, ses flèches oui.' : ph && !cpyFl(src) && !cpyMic().some(Boolean) ? cpyPh(src) : r ? 'Change ce que tu veux, la sienne ne bouge pas.' : 'À toi de mettre ton rythme.'}`, false, dit);
}
