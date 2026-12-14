// Source unique de la version de l'app (lue par la page ET par le service worker).
// À chaque mise à jour : incrémenter APP_VERSION et ajouter une entrée au changelog.
self.APP_VERSION = '1.3.0';
self.APP_CHANGELOG = [
  { v: '1.3.0', d: '14/12/2026', items: [
    'Reprise de séance : si l\'app est fermée en pleine séance, un bandeau « Séance en cours » permet de reprendre là où tu en étais (ou d\'arrêter et enregistrer)',
  ] },
  { v: '1.2.0', d: '14/12/2026', items: [
    'Gros bouton principal pendant la séance (Pause, Série faite, Passer le repos) ; l\'anneau du timer est aussi tapable',
    'Nouvelle catégorie Mobilité : 15 exercices de mobilité et souplesse, surtout hanches',
    'Nouvelle séance modèle « Mobilité hanches (20 min) »',
    'Numéro de version, nouveautés et version dans le nom des sauvegardes',
    'Correctif : un exercice passé avec ⏭ n\'est plus compté comme fait',
  ] },
  { v: '1.1.0', d: '14/12/2026', items: ['Fiches explicatives (ⓘ) pour chaque exercice : pourquoi, comment faire, muscles'] },
  { v: '1.0.0', d: '14/12/2026', items: ['Première version : séances, timers, voix, historique, bibliothèque d\'exercices'] },
];
