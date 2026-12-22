/* ═══ Les conditions d'utilisation (22/12, demande de Lucas) : le même texte que conditions.html (page publique pour le Play Store).
   Si l'un change, changer l'autre, et la date. Ouvertes depuis la connexion, le pseudo et Réglages › L'appli. ═══ */
const CGU_DATE = '22 décembre 2026';
const CGU = [
  ['L’appli', ['Médi est gratuite et marche aussi sans compte. On l’améliore souvent : une fonction peut changer ou disparaître.', 'On fait de notre mieux pour qu’elle marche bien, sans pouvoir promettre qu’elle ne tombera jamais en panne. Pense à sauvegarder tes fiches (Réglages › Mon carnet). Rien dans cette page ne t’enlève les droits que la loi te donne.']],
  ['Ton compte', ['Tu as au moins 15 ans, ou l’accord d’un parent. L’adresse e-mail est la tienne, et ton pseudo ne fait pas croire que tu es quelqu’un d’autre.', 'Tu peux supprimer ton compte quand tu veux : Réglages › Mon compte.']],
  ['Ce que tu crées est à toi', ['Tes fiches, tes prises et tes textes t’appartiennent. Tu nous autorises seulement à les garder, à les copier sur tes appareils et à les montrer aux personnes que tu as choisies, pour faire marcher l’appli.', 'Cette autorisation s’arrête quand tu repasses une fiche ou une prise en privé, ou quand tu la supprimes. Quelqu’un qui a déjà ajouté ta fiche à son carnet garde sa copie.']],
  ['Ce que tu peux partager', ['Ta façon de jouer un morceau : tes accords, ton rythme, tes notes, tes prises à toi. Une chanson garde ses auteurs : la jouer ne te donne pas de droits sur elle.', 'Ne partage pas : les paroles d’une chanson, l’enregistrement d’un artiste, le son d’un tuto, une partition ou une tablature recopiée d’un livre ou d’un site ; rien d’insultant, de haineux, de violent, de sexuel ou d’interdit par la loi ; rien sur la vie privée de quelqu’un ; pas de publicité ni de messages en masse.']],
  ['Signaler, bloquer, retirer', ['Sur chaque profil et chaque fiche d’un autre guitariste, « Signaler » nous prévient et « Bloquer » le fait disparaître pour toi.', 'Une personne lit les signalements, pas un robot. On peut retirer une fiche ou une prise, ou fermer un compte si c’est grave ou si ça se répète. Si ça t’arrive, on te dit pourquoi, et tu peux nous demander de revoir la décision.', 'Tu es l’auteur ou l’ayant droit de quelque chose qui n’a rien à faire ici ? Écris-nous : on le retire vite.']],
  ['À ne pas faire', ['Forcer l’accès au compte de quelqu’un, aspirer les fiches des autres avec un programme, ou chercher à casser le service.']],
  ['Les accords et les tutos', ['Une fiche peut contenir des erreurs, même les nôtres : ton oreille a le dernier mot.', 'Les vidéos de YouTube, TikTok et Instagram, et les pochettes d’Apple Music, viennent de ces services et suivent leurs règles. Médi n’est ni leur filiale ni leur partenaire.']],
  ['Les achats', ['Aujourd’hui, rien n’est à payer dans Médi. Si une offre payante arrive, son prix, sa durée et la façon de l’arrêter seront écrits avant tout achat.']],
  ['Si quelque chose change', ['Un changement important de ces conditions est annoncé dans l’appli avant de s’appliquer. Si l’appli devait s’arrêter un jour, on te préviendrait assez tôt pour sauvegarder ton carnet.', 'Ces conditions suivent le droit français. Si tu vis dans un autre pays, tu gardes la protection de ses lois.']],
  ['Nous écrire', ['À l’adresse de contact affichée sur la page de l’appli dans le Play Store. Tes données : voir la page Confidentialité.']]
];
function cguOpen() {
  const o = dpOpen('cgu', `<h2 class="ko-t2">Conditions d’utilisation</h2><div class="ko-rl cgu"><p>En créant un compte ou en choisissant un pseudo, tu acceptes ces conditions.</p>${CGU.map(([t, l]) => `<h3>${t}</h3>${l.map(x => `<p>${x}</p>`).join('')}`).join('')}<p class="ko-tn">Mise à jour : ${CGU_DATE}.</p></div>`, 'cgu-ov');
  return o;
}
const cguLien = t => `${t} <button type="button" class="ko-lk" onclick="cguOpen()">conditions d’utilisation</button>`;
// la ligne sous les boutons de connexion (réglages, Hub, accueil)
{ const _b = sbBtnsHTML; sbBtnsHTML = function () { return _b.apply(this, arguments).replace(/<\/p><\/div>$/, `</p><p class="sb-note cgu-n">${cguLien('En continuant, tu acceptes les')}.</p></div>`); }; }
{ const _h = bvHCompte; bvHCompte = function () { return _h.apply(this, arguments).replace('Tes prises restent sur ce téléphone.</p>', `Tes prises restent sur ce téléphone. ${cguLien('En créant un compte, tu acceptes les')}.</p>`); }; }
{ const _l = bvLogin; bvLogin = function () { const r = _l.apply(this, arguments), b = document.querySelector('#bv .bv-s-salut:not(.out) .bv-bot .sb-btns'); if (b && !b.querySelector('.cgu-n')) { b.insertAdjacentHTML('beforeend', `<p class="sb-note cgu-n">${cguLien('En continuant, tu acceptes les')}.</p>`); bvPlace(); } return r; }; }
// le pseudo : les règles du partage, et les conditions
{ const _p = koPseudoAsk; koPseudoAsk = function () { const r = _p.apply(this, arguments), t = document.querySelector('#ko-ps .ko-tn'); if (t) t.innerHTML = t.innerHTML.replace(/\.\s*$/, '') + ` et ${cguLien('les')}.`; return r; }; }
