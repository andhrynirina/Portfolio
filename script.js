// Menu mobile
const boutonMenu = document.querySelector('.bouton-menu');
const liensNavigation = document.querySelector('.liens-navigation');

boutonMenu.addEventListener('click', () => {
  const estOuvert = liensNavigation.classList.toggle('ouvert');
  boutonMenu.setAttribute('aria-expanded', String(estOuvert));
});

liensNavigation.querySelectorAll('a').forEach(lien => {
  lien.addEventListener('click', () => {
    liensNavigation.classList.remove('ouvert');
    boutonMenu.setAttribute('aria-expanded', 'false');
  });
});

// Année du pied de page
document.getElementById('annee').textContent = new Date().getFullYear();

// Apparition du code ligne par ligne (une seule animation, au chargement)
(function afficherCode() {
  const code = document.querySelector('#code code');
  if (!code) return;
  const reduire = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lignes = code.innerHTML.split('\n').map(ligne => `<span class="ligne">${ligne}</span>`);
  code.innerHTML = lignes.join('\n');
  const elements = code.querySelectorAll('.ligne');
  elements.forEach((element, indice) => {
    if (reduire) element.classList.add('visible');
    else setTimeout(() => element.classList.add('visible'), 250 + indice * 260);
  });
})();

// Barre de progression de lecture
const progression = document.createElement('div');
progression.className = 'progression';
progression.setAttribute('aria-hidden', 'true');
document.body.prepend(progression);
function mettreAJourProgression() {
  const maximum = document.documentElement.scrollHeight - window.innerHeight;
  progression.style.transform = `scaleX(${maximum > 0 ? window.scrollY / maximum : 0})`;
}
window.addEventListener('scroll', mettreAJourProgression, { passive: true });
mettreAJourProgression();

// Apparition des éléments au défilement
(function afficherAuDefilement() {
  const reduire = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduire || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('avec-script');
  const groupes = ['.grille-apropos > div', '.infos div', 'section h2', '.introduction', '.ligne-competence', '.projet', '.panneau'];
  const cibles = document.querySelectorAll(groupes.join(','));
  cibles.forEach(element => {
    element.classList.add('apparition');
    const freres = [...element.parentElement.children].filter(enfant => enfant.classList.contains('apparition'));
    element.style.setProperty('--delai', `${Math.max(freres.indexOf(element), 0) * 0.09}s`);
  });
  const observateur = new IntersectionObserver(entrees => {
    entrees.forEach(entree => { if (entree.isIntersecting) { entree.target.classList.add('apparu'); observateur.unobserve(entree.target); } });
  }, { threshold: 0.15 });
  cibles.forEach(element => observateur.observe(element));
})();

// Lien actif dans le menu selon la section visible
(function lienActif() {
  const liens = [...document.querySelectorAll('.liens-navigation a')].filter(lien => lien.getAttribute('href').startsWith('#'));
  const sections = liens.map(lien => document.querySelector(lien.getAttribute('href'))).filter(Boolean);
  if (!('IntersectionObserver' in window)) return;
  const observateur = new IntersectionObserver(entrees => {
    entrees.forEach(entree => {
      if (entree.isIntersecting) {
        liens.forEach(lien => lien.classList.toggle('actif', lien.getAttribute('href') === '#' + entree.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(section => observateur.observe(section));
})();
