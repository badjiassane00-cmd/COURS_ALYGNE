/* Coquille partagée : en-tête, pied de page, menu latéral selon data-role. */
const page = location.pathname.split('/').pop() || 'index.html';
const MENUS = {
  learner: [['apprenant.html','🎒','Mes cours'],['cours.html','🔎','Catalogue'],['apprenant.html#achats','🧾','Mes achats'],['profil.html','👤','Mon profil']],
  teacher: [['formateur.html','📊','Tableau de bord'],['formateur-cours.html','🎬','Mes cours'],['formateur-apprenants.html','🧑‍🎓','Mes apprenants'],['profil.html','👤','Mon profil']],
  admin:   [['admin.html','🏠','Vue d’ensemble'],['admin-utilisateurs.html','👥','Utilisateurs'],['admin-cours.html','📚','Cours & catégories'],['profil.html','👤','Mon profil']]
};
const USERS = {learner:['Awa Ndiaye','Apprenante'],teacher:['Moussa Diallo','Formateur'],admin:['Admin Alygne','Administrateur']};
const logo = '<a class="logo" href="index.html"><i>☀</i>Alygne</a>';
const header = document.getElementById('site-header');
if (header) header.outerHTML = `<header class="top"><div class="wrap">${logo}
 <nav class="nav" id="nav"><a href="index.html">Accueil</a><a href="cours.html">Cours</a><a href="index.html#comment">Comment ça marche</a><a href="inscription.html?role=teacher">Devenir formateur</a></nav>
 <div class="acts"><a class="btn btn-ghost btn-sm" href="connexion.html">Se connecter</a><a class="btn btn-sun btn-sm" href="inscription.html">S’inscrire</a><button class="burger" aria-label="Menu" onclick="nav.classList.toggle('open')">☰</button></div></div></header>`;
document.querySelectorAll('.nav a').forEach(a => { if (a.getAttribute('href') === page) a.classList.add('on'); });
const footer = document.getElementById('site-footer');
if (footer) footer.outerHTML = `<footer class="f"><div class="wrap"><div class="grid g4"><div>${logo.replace('<a','<a style="color:#fff"')}<p class="sm" style="margin-top:12px">Des cours en vidéo et en direct, avec des formateurs d’ici et d’ailleurs.</p></div>
 <div><h4>Apprendre</h4><a href="cours.html">Catalogue</a><a href="inscription.html">Créer un compte</a><a href="connexion.html">Se connecter</a></div>
 <div><h4>Enseigner</h4><a href="inscription.html?role=teacher">Devenir formateur</a><a href="formateur.html">Espace formateur</a></div>
 <div><h4>Aide</h4><a href="#">Contact</a><a href="#">Paiements Wave &amp; Orange Money</a><a href="#">Conditions</a></div></div>
 <p class="sm center" style="margin-top:36px">© 2026 Alygne. Tous droits réservés.</p></div></footer>`;
const side = document.getElementById('side');
if (side) {
  const role = document.body.dataset.role, [n, r] = USERS[role];
  side.outerHTML = `<aside class="side-nav">${logo}${MENUS[role].map(([h,i,l]) => `<a href="${h}" class="${h === page ? 'on' : ''}"><span>${i}</span>${l}</a>`).join('')}
  <div class="me"><span class="av" style="margin:0">${n[0]}</span><div><b class="sm">${n}</b><div class="sm muted">${r}</div></div></div><a href="connexion.html" class="sm muted">↩ Se déconnecter</a></aside>`;
}
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),2400)}
document.querySelectorAll('[data-toast]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); toast(b.dataset.toast); }));
document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.open).classList.add('open')));
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('.modal').classList.remove('open')));
document.querySelectorAll('.tabs').forEach(t => t.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  t.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll(t.dataset.target).forEach(p => p.hidden = p.id !== b.dataset.tab);
}));
