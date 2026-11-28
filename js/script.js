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

//Galerie de captures du projet Gestion des élèves
(function galerieProjet() {
  const boutonOuvrir = document.querySelector('[data-galerie]');
  const fenetre = document.getElementById('visionneuse');
  if (!boutonOuvrir || !fenetre || typeof fenetre.showModal !== 'function') return;

  const dossier = 'Ressource/image/gestion-eleves/';
  const captures = [
    { fichier: 'accueil.png', legende: 'Accueil : recherche d’un élève et liste des classes' },
    { fichier: 'recherche.png', legende: 'Recherche instantanée d’un élève par son nom' },
    { fichier: 'liste-classe.png', legende: 'Liste d’une classe avec contact du parent, vie scolaire et écolage' },
    { fichier: 'nouvel-eleve.png', legende: 'Formulaire d’inscription d’un nouvel élève' },
    { fichier: 'identite.png', legende: 'Fiche élève : informations personnelles' },
    { fichier: 'ecolage.png', legende: 'Fiche élève : suivi des paiements de l’écolage' },
    { fichier: 'vie-scolaire.png', legende: 'Fiche élève : pénalisations, avertissements, retards et absences' },
    { fichier: 'fin-annee.png', legende: 'Fiche élève : décision de fin d’année scolaire' }
  ];

  const image = fenetre.querySelector('.visionneuse-image');
  const legende = fenetre.querySelector('.visionneuse-legende');
  const compteur = fenetre.querySelector('.visionneuse-compteur');
  let position = 0;

  function afficher(nouvellePosition) {
    position = (nouvellePosition + captures.length) % captures.length;
    const capture = captures[position];
    image.src = dossier + capture.fichier;
    image.alt = capture.legende;
    legende.textContent = capture.legende;
    compteur.textContent = (position + 1) + ' / ' + captures.length;
  }

  boutonOuvrir.addEventListener('click', () => {
    afficher(0);
    fenetre.showModal();
    document.body.style.overflow = 'hidden';
  });

  fenetre.addEventListener('close', () => {
    document.body.style.overflow = '';
  });

  fenetre.querySelector('.visionneuse-fermer').addEventListener('click', () => fenetre.close());
  fenetre.querySelector('.visionneuse-precedent').addEventListener('click', () => afficher(position - 1));
  fenetre.querySelector('.visionneuse-suivant').addEventListener('click', () => afficher(position + 1));

  // Un clic en dehors de l’image ferme la visionneuse
  fenetre.addEventListener('click', evenement => {
    if (evenement.target === fenetre) fenetre.close();
  });

  fenetre.addEventListener('keydown', evenement => {
    if (evenement.key === 'ArrowLeft') afficher(position - 1);
    if (evenement.key === 'ArrowRight') afficher(position + 1);
  });

  // Balayage du doigt sur mobile
  let departX = 0;
  image.addEventListener('touchstart', evenement => {
    departX = evenement.changedTouches[0].clientX;
  }, { passive: true });
  image.addEventListener('touchend', evenement => {
    const ecart = evenement.changedTouches[0].clientX - departX;
    if (Math.abs(ecart) > 50) afficher(position + (ecart < 0 ? 1 : -1));
  }, { passive: true });
})();
