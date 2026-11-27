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

//Année du pied de page 
document.getElementById('annee').textContent = new Date().getFullYear();

//Apparition du code ligne par ligne 
(function afficherCodeLigneParLigne() {
  const code = document.querySelector('#code code');
  if (!code) return;
  const reduireAnimations = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lignes = code.innerHTML.split('\n').map(ligne => `<span class="ligne">${ligne}</span>`);
  code.innerHTML = lignes.join('\n');
  const elements = code.querySelectorAll('.ligne');
  elements.forEach((element, i) => {
    if (reduireAnimations) element.classList.add('affichee');
    else setTimeout(() => element.classList.add('affichee'), 250 + i * 260);
  });
})();

//Barre de progression de lecture
const barreProgression = document.createElement('div');
barreProgression.className = 'progression';
barreProgression.setAttribute('aria-hidden', 'true');
document.body.prepend(barreProgression);

function mettreAJourProgression() {
  const maximum = document.documentElement.scrollHeight - window.innerHeight;
  barreProgression.style.transform = `scaleX(${maximum > 0 ? window.scrollY / maximum : 0})`;
}
window.addEventListener('scroll', mettreAJourProgression, { passive: true });
mettreAJourProgression();

//Apparition des éléments au défilement
(function apparitionAuDefilement() {
  const reduireAnimations = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduireAnimations || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js-actif');
  const groupes = ['.apropos-grille > div', '.infos div', 'section h2', '.intro', '.carte-competence', '.projet', '.panneau'];
  const cibles = document.querySelectorAll(groupes.join(','));
  cibles.forEach(element => {
    element.classList.add('apparition');
    const freres = [...element.parentElement.children].filter(enfant => enfant.classList.contains('apparition'));
    element.style.setProperty('--delai', `${Math.max(freres.indexOf(element), 0) * 0.09}s`);
  });
  const observateur = new IntersectionObserver(entrees => {
    entrees.forEach(entree => {
      if (entree.isIntersecting) {
        entree.target.classList.add('apparu');
        observateur.unobserve(entree.target);
      }
    });
  }, { threshold: 0.15 });
  cibles.forEach(element => observateur.observe(element));
})();

//Lien actif dans le menu selon la section visible au scroll
(function lienActif() {
  if (!('IntersectionObserver' in window)) return;
  const liens = [...document.querySelectorAll('.liens-navigation a')].filter(a => a.getAttribute('href').startsWith('#'));
  const sections = liens.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const observateur = new IntersectionObserver(entrees => {
    entrees.forEach(entree => {
      if (entree.isIntersecting) {
        liens.forEach(a => a.classList.toggle('actif', a.getAttribute('href') === '#' + entree.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(section => observateur.observe(section));
})();
