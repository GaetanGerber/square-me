// Bibliothèque d'exercices par défaut + séances modèles
// mode: 'time' (durée en s) ou 'reps' (répétitions)
// cat: echauffement | muscu | renfo | etirement
window.CATS = {
  echauffement: { label: 'Échauffement', short: 'Échauff.', color: '#ff9f43' },
  muscu:        { label: 'Muscu',        short: 'Muscu',    color: '#6c8cff' },
  renfo:        { label: 'Renfo',        short: 'Renfo',    color: '#2ed47a' },
  etirement:    { label: 'Étirement',    short: 'Étirem.',  color: '#c58cff' },
};

window.EQUIPS = ['Machine cardio', 'Tapis', 'Poids du corps', 'Haltères', 'Barre', 'Machine', 'Poulie', 'Banc', 'Marche / step'];

(function () {
  // E(id, nom, cat, zone, matériel, mode, séries, reps|durée, repos, unilatéral, variantes, note)
  const E = (id, name, cat, zone, equip, mode, sets, val, rest, uni, variations, note) => ({
    id, name, cat, zone, equip, mode, sets, reps: mode === 'reps' ? val : 10,
    duration: mode === 'time' ? val : 30, rest, uni: !!uni, variations: variations || [], note: note || '', builtin: true,
  });

  window.DEFAULT_EXERCISES = [
    // ───── ÉCHAUFFEMENT : cardio salle
    E('velo', 'Vélo', 'echauffement', 'Cardio', 'Machine cardio', 'time', 1, 600, 60, 0,
      ['Résistance légère', 'Progressif', 'Intervalles 30/30', 'Vélo elliptique'], 'Cadence 85-95 rpm, monter la résistance progressivement.'),
    E('tapis-course', 'Tapis de course', 'echauffement', 'Cardio', 'Machine cardio', 'time', 1, 600, 60, 0,
      ['Footing facile', 'Marche inclinée', 'Progressif', 'Lignes droites'], 'Inclinaison 1 % pour simuler l\'extérieur.'),
    E('rameur', 'Rameur', 'echauffement', 'Cardio', 'Machine cardio', 'time', 1, 480, 60, 0,
      ['Technique (cadence 20)', 'Progressif', 'Intervalles 250 m'], 'Jambes → buste → bras ; dos neutre.'),
    E('escalier', 'Montées d\'escalier', 'echauffement', 'Cardio', 'Machine cardio', 'time', 1, 480, 60, 0,
      ['Stairmaster rythme régulier', 'Une marche sur deux', 'Latéral (sans appuis mains)'], 'Ne pas s\'appuyer sur les rampes.'),
    // ───── ÉCHAUFFEMENT : mobilité / activation
    E('balancier-jambes', 'Balanciers de jambes', 'echauffement', 'Hanches', 'Poids du corps', 'reps', 1, 12, 15, 1,
      ['Avant-arrière', 'Latéral'], 'Amplitude progressive, buste droit.'),
    E('cercles-hanches', 'Cercles de hanches', 'echauffement', 'Hanches', 'Poids du corps', 'reps', 1, 10, 15, 0,
      ['Debout', 'À quatre pattes (fire hydrant)'], ''),
    E('chevilles-mob', 'Mobilité chevilles', 'echauffement', 'Chevilles', 'Poids du corps', 'reps', 1, 12, 15, 1,
      ['Genou au mur', 'Cercles', 'Alphabet avec le pied'], ''),
    E('chat-vache', 'Chat-vache', 'echauffement', 'Lombaires', 'Tapis', 'reps', 1, 10, 15, 0,
      [], 'Mouvement lent, synchronisé avec la respiration.'),
    E('worlds-greatest', 'World\'s greatest stretch', 'echauffement', 'Hanches', 'Poids du corps', 'reps', 1, 5, 15, 1,
      ['Avec rotation thoracique', 'Avec main au sol'], ''),
    E('fentes-dyn', 'Fentes marchées dynamiques', 'echauffement', 'Jambes', 'Poids du corps', 'reps', 1, 10, 20, 0,
      ['Avec rotation du buste', 'Bras au-dessus de la tête'], ''),
    E('gammes', 'Gammes athlétiques', 'echauffement', 'Jambes', 'Poids du corps', 'time', 3, 30, 20, 0,
      ['Montées de genoux', 'Talons-fesses', 'Pas chassés', 'Skipping', 'Foulées bondissantes'], ''),
    E('activation-fessiers', 'Activation fessiers', 'echauffement', 'Fessiers', 'Tapis', 'reps', 1, 15, 15, 0,
      ['Pont fessier', 'Clamshell', 'Abduction couché'], ''),
    E('pogo', 'Pogo hops', 'echauffement', 'Chevilles', 'Poids du corps', 'time', 2, 20, 30, 0,
      ['Sur place', 'Avant-arrière', 'Latéral', 'Unipodal'], 'Petits rebonds, contact au sol court, chevilles raides.'),

    // ───── RENFO : gainage
    E('gainage', 'Gainage ventral', 'renfo', 'Abdos', 'Tapis', 'time', 3, 45, 30, 0,
      ['Sur avant-bras', 'Bras tendus', 'Lever une jambe', 'Lever bras + jambe opposés', 'Pieds sur swiss ball', 'Shoulder taps', 'Pieds surélevés'],
      'Bassin en rétroversion, fessiers serrés, ne pas creuser le dos.'),
    E('gainage-lat', 'Gainage latéral', 'renfo', 'Abdos', 'Tapis', 'time', 3, 30, 20, 1,
      ['Sur genoux', 'Classique', 'Jambe supérieure levée', 'Dips de hanche', 'Avec rotation'], 'Aligner tête-bassin-pieds.'),
    E('copenhagen', 'Copenhagen plank', 'renfo', 'Adducteurs', 'Banc', 'time', 3, 20, 30, 1,
      ['Genou sur le banc (facile)', 'Pied sur le banc', 'Avec montée de genou'], 'Excellente prévention des pubalgies.'),
    E('bird-dog', 'Bird-dog', 'renfo', 'Lombaires', 'Tapis', 'reps', 3, 10, 30, 1,
      ['Classique', 'Pause 5 s en extension', 'Genoux décollés'], 'Dos plat, bassin immobile : imaginer un verre d\'eau sur les lombaires.'),
    E('dead-bug', 'Dead bug', 'renfo', 'Abdos', 'Tapis', 'reps', 3, 10, 30, 0,
      ['Classique', 'Jambes seules', 'Avec haltère tenu à bout de bras', 'Tempo lent 4 s'], 'Lombaires plaquées au sol tout du long.'),
    E('mcgill', 'Curl-up McGill', 'renfo', 'Abdos', 'Tapis', 'reps', 3, 8, 30, 0,
      ['Pause 10 s', 'Coudes décollés'], 'Une jambe pliée, mains sous les lombaires : abdos sans flexion lombaire.'),
    E('crunch', 'Abdos (crunch)', 'renfo', 'Abdos', 'Tapis', 'reps', 3, 15, 30, 0,
      ['Crunch classique', 'Crunch inversé', 'Bicycle crunch', 'Relevés de jambes', 'Hollow hold'], 'Préférer McGill / dead bug si les lombaires sont sensibles.'),
    E('pallof', 'Pallof press', 'renfo', 'Abdos', 'Poulie', 'reps', 3, 10, 30, 1,
      ['Debout', 'À genoux', 'Fente'], 'Anti-rotation : le buste ne doit pas tourner.'),
    E('superman', 'Superman', 'renfo', 'Lombaires', 'Tapis', 'reps', 3, 10, 30, 0,
      ['Alterné bras/jambe', 'Bras seuls (Y-T-W)', 'Tenue 3 s'], 'Amplitude modérée, sans douleur.'),
    E('extension-lomb', 'Extensions lombaires (banc)', 'renfo', 'Lombaires', 'Banc', 'reps', 3, 12, 45, 0,
      ['Poids du corps', 'Bras croisés', 'Disque contre la poitrine'], 'Jusqu\'à l\'alignement, sans hyperextension.'),
    // ───── RENFO : ponts / ischios / fessiers
    E('pont-ischios', 'Pont pour ischios', 'renfo', 'Ischios', 'Tapis', 'reps', 3, 12, 30, 0,
      ['Pont fessier classique', 'Pieds loin (ischios)', 'Unipodal', 'Pieds sur banc', 'Pieds sur swiss ball', 'Leg curl swiss ball', 'Tenue isométrique 30 s'],
      'Pousser dans les talons, serrer les fessiers en haut.'),
    E('nordic', 'Nordic hamstring curl', 'renfo', 'Ischios', 'Tapis', 'reps', 3, 5, 90, 0,
      ['Négatif seul', 'Avec élastique d\'aide', 'Complet'], 'Descente lente 3-5 s. Très efficace contre les blessures aux ischios.'),
    E('abduction-couche', 'Abduction de hanche couché', 'renfo', 'Fessiers', 'Tapis', 'reps', 3, 15, 30, 1,
      ['Classique', 'Avec lest', 'Clamshell'], 'Moyen fessier : stabilité du bassin en course.'),
    // ───── RENFO : chevilles / mollets / proprio
    E('mollets-uni', 'Mollets unipodal', 'renfo', 'Mollets', 'Marche / step', 'reps', 3, 15, 45, 1,
      ['Sur le sol', 'Sur marche (amplitude)', 'Genou plié (soléaire)', 'Avec haltère', 'Tempo 3 s descente'], ''),
    E('tibial', 'Relevés de pointe (tibial)', 'renfo', 'Chevilles', 'Poids du corps', 'reps', 3, 20, 30, 0,
      ['Dos au mur', 'Sur talons en marchant'], 'Prévention périostite.'),
    E('equilibre', 'Équilibre unipodal', 'renfo', 'Chevilles', 'Poids du corps', 'time', 2, 30, 15, 1,
      ['Yeux ouverts', 'Yeux fermés', 'Sur coussin/BOSU', 'Avec lancer de balle', 'Star excursion'], ''),
    E('marche-pointes', 'Marche sur pointes / talons', 'renfo', 'Chevilles', 'Poids du corps', 'time', 2, 30, 15, 0,
      ['Pointes', 'Talons', 'Bord externe'], ''),

    // ───── MUSCU : jambes
    E('squat-goblet', 'Squat goblet', 'muscu', 'Jambes', 'Haltères', 'reps', 3, 10, 75, 0,
      ['Goblet haltère', 'Squat barre', 'Squat sauté (pliométrie)', 'Tempo 3-1-1'], ''),
    E('fente-bulgare', 'Fente bulgare', 'muscu', 'Jambes', 'Haltères', 'reps', 3, 8, 60, 1,
      ['Poids du corps', 'Haltères', 'Pied avant surélevé'], 'Indispensable pour le coureur : force unilatérale.'),
    E('step-up', 'Step-up', 'muscu', 'Jambes', 'Banc', 'reps', 3, 10, 60, 1,
      ['Poids du corps', 'Haltères', 'Avec montée de genou', 'Latéral'], 'Pousser uniquement avec la jambe sur le banc.'),
    E('sdt-roumain', 'Soulevé de terre roumain', 'muscu', 'Ischios', 'Haltères', 'reps', 3, 10, 75, 0,
      ['Haltères', 'Barre', 'Unipodal'], 'Hanches vers l\'arrière, dos neutre, genoux légèrement fléchis.'),
    E('presse', 'Presse à cuisses', 'muscu', 'Jambes', 'Machine', 'reps', 3, 10, 90, 0,
      ['Pieds écartés', 'Pieds hauts (ischios/fessiers)', 'Unilatérale'], ''),
    E('leg-curl', 'Leg curl', 'muscu', 'Ischios', 'Machine', 'reps', 3, 12, 60, 0,
      ['Assis', 'Allongé', 'Unilatéral'], ''),
    E('leg-ext', 'Leg extension', 'muscu', 'Jambes', 'Machine', 'reps', 3, 12, 60, 0,
      ['Bilatéral', 'Unilatéral'], ''),
    E('mollets-machine', 'Mollets machine', 'muscu', 'Mollets', 'Machine', 'reps', 3, 12, 60, 0,
      ['Debout', 'Assis (soléaire)', 'Presse'], ''),
    E('hip-thrust', 'Hip thrust', 'muscu', 'Fessiers', 'Barre', 'reps', 3, 10, 75, 0,
      ['Barre', 'Machine', 'Unipodal'], ''),
    E('abducteurs-machine', 'Abducteurs / adducteurs machine', 'muscu', 'Hanches', 'Machine', 'reps', 3, 15, 45, 0,
      ['Abducteurs', 'Adducteurs'], ''),
    // ───── MUSCU : haut du corps
    E('pompes', 'Pompes', 'muscu', 'Pectoraux', 'Poids du corps', 'reps', 3, 12, 60, 0,
      ['Sur genoux', 'Classiques', 'Mains serrées (triceps)', 'Pieds surélevés', 'Tempo lent'], 'Gainage du corps entier.'),
    E('dev-couche', 'Développé couché', 'muscu', 'Pectoraux', 'Haltères', 'reps', 3, 10, 90, 0,
      ['Haltères', 'Barre', 'Incliné', 'Chest press machine'], ''),
    E('dev-militaire', 'Développé épaules', 'muscu', 'Épaules', 'Haltères', 'reps', 3, 10, 75, 0,
      ['Assis haltères', 'Debout haltères', 'Machine', 'Arnold press'], ''),
    E('tirage-vertical', 'Tirage vertical', 'muscu', 'Dos', 'Poulie', 'reps', 3, 10, 75, 0,
      ['Prise large', 'Prise serrée', 'Tractions', 'Tractions assistées'], ''),
    E('rowing', 'Rowing', 'muscu', 'Dos', 'Haltères', 'reps', 3, 10, 60, 1,
      ['Haltère un bras', 'Poulie basse assis', 'Machine', 'Barre buste penché'], 'Dos neutre, tirer avec le coude.'),
    E('face-pull', 'Face pull', 'muscu', 'Épaules', 'Poulie', 'reps', 3, 15, 45, 0,
      ['Corde poulie', 'Oiseau haltères'], 'Posture et santé des épaules.'),
    E('elevations-lat', 'Élévations latérales', 'muscu', 'Épaules', 'Haltères', 'reps', 3, 12, 45, 0,
      ['Haltères', 'Poulie'], ''),
    E('dips', 'Dips', 'muscu', 'Triceps', 'Banc', 'reps', 3, 10, 60, 0,
      ['Sur banc', 'Barres parallèles', 'Machine assistée'], ''),
    E('curl-biceps', 'Curl biceps', 'muscu', 'Biceps', 'Haltères', 'reps', 3, 12, 45, 0,
      ['Haltères alternés', 'Marteau', 'Poulie'], ''),
    E('farmer', 'Marche du fermier', 'muscu', 'Gainage', 'Haltères', 'time', 3, 40, 60, 0,
      ['Deux haltères', 'Un seul côté (suitcase)'], 'Gainage anti-inclinaison : top pour les lombaires.'),

    // ───── ÉTIREMENTS
    E('etir-ischios', 'Étirement ischios', 'etirement', 'Ischios', 'Tapis', 'time', 1, 40, 5, 1,
      ['Allongé avec sangle', 'Debout pied sur support', 'Assis'], 'Dos droit, bascule depuis la hanche.'),
    E('etir-quadri', 'Étirement quadriceps', 'etirement', 'Jambes', 'Poids du corps', 'time', 1, 40, 5, 1,
      ['Debout', 'Couché sur le côté'], 'Bassin en rétroversion, genoux serrés.'),
    E('etir-mollets', 'Étirement mollets', 'etirement', 'Mollets', 'Poids du corps', 'time', 1, 40, 5, 1,
      ['Jambe tendue (gastrocnémien)', 'Genou plié (soléaire)', 'Sur marche'], ''),
    E('etir-psoas', 'Étirement psoas (fente basse)', 'etirement', 'Hanches', 'Tapis', 'time', 1, 40, 5, 1,
      ['Classique', 'Bras levé côté étiré', 'Avec quadriceps (couch stretch)'], 'Clé pour soulager les lombaires des coureurs.'),
    E('etir-fessier', 'Étirement fessier (figure 4)', 'etirement', 'Fessiers', 'Tapis', 'time', 1, 40, 5, 1,
      ['Allongé', 'Assis', 'Pigeon'], ''),
    E('etir-adducteurs', 'Étirement adducteurs', 'etirement', 'Adducteurs', 'Tapis', 'time', 1, 40, 5, 0,
      ['Papillon', 'Grenouille', 'Fente latérale'], ''),
    E('etir-tfl', 'Étirement TFL / bandelette', 'etirement', 'Hanches', 'Poids du corps', 'time', 1, 30, 5, 1,
      ['Debout jambes croisées', 'Allongé'], ''),
    E('posture-enfant', 'Posture de l\'enfant', 'etirement', 'Lombaires', 'Tapis', 'time', 1, 45, 5, 0,
      ['Classique', 'Bras sur le côté'], 'Respiration ventrale lente.'),
    E('genoux-poitrine', 'Genoux-poitrine', 'etirement', 'Lombaires', 'Tapis', 'time', 1, 40, 5, 0,
      ['Deux genoux', 'Un genou', 'Rotation au sol (twist)'], ''),
    E('etir-pecs', 'Étirement pectoraux', 'etirement', 'Pectoraux', 'Poids du corps', 'time', 1, 30, 5, 1,
      ['Contre un mur', 'Encadrement de porte'], ''),
    E('etir-epaules', 'Étirement épaules / dos', 'etirement', 'Épaules', 'Poids du corps', 'time', 1, 30, 5, 1,
      ['Bras croisé', 'Triceps derrière la tête', 'Thread the needle'], ''),
  ];

  // Séances modèles (items: [exerciseId, sets, reps|durée, repos, variante?])
  const T = (id, name, items) => ({
    id, name, builtin: true,
    items: items.map(([exId, sets, val, rest, variation]) => {
      const ex = window.DEFAULT_EXERCISES.find(e => e.id === exId);
      return { exId, sets, reps: ex.mode === 'reps' ? val : ex.reps, duration: ex.mode === 'time' ? val : ex.duration, rest, variation: variation || '', weight: '' };
    }),
  });

  window.DEFAULT_TEMPLATES = [
    T('t-lombaires', 'Gainage & lombaires (25 min)', [
      ['chat-vache', 1, 10, 10], ['activation-fessiers', 1, 15, 15, 'Pont fessier'],
      ['dead-bug', 3, 10, 30], ['bird-dog', 3, 8, 30, 'Pause 5 s en extension'], ['mcgill', 3, 6, 30],
      ['gainage', 3, 40, 30, 'Sur avant-bras'], ['gainage-lat', 2, 30, 20, 'Classique'],
      ['pont-ischios', 3, 12, 30, 'Pont fessier classique'],
      ['etir-psoas', 1, 40, 5], ['posture-enfant', 1, 45, 0],
    ]),
    T('t-jambes', 'Renfo coureur : jambes & chevilles', [
      ['velo', 1, 480, 60, 'Progressif'], ['chevilles-mob', 1, 12, 10, 'Genou au mur'],
      ['fente-bulgare', 3, 8, 60, 'Haltères'], ['sdt-roumain', 3, 10, 75, 'Unipodal'],
      ['nordic', 3, 5, 90, 'Négatif seul'], ['mollets-uni', 3, 15, 45, 'Sur marche (amplitude)'],
      ['mollets-uni', 2, 15, 45, 'Genou plié (soléaire)'], ['tibial', 2, 20, 30],
      ['equilibre', 2, 30, 15, 'Yeux fermés'], ['copenhagen', 2, 20, 30, 'Genou sur le banc (facile)'],
      ['etir-mollets', 1, 40, 5], ['etir-ischios', 1, 40, 0],
    ]),
    T('t-haut', 'Maintien haut du corps', [
      ['rameur', 1, 360, 60, 'Progressif'],
      ['dev-couche', 3, 10, 90, 'Haltères'], ['tirage-vertical', 3, 10, 75, 'Prise large'],
      ['dev-militaire', 3, 10, 75, 'Assis haltères'], ['rowing', 3, 10, 60, 'Haltère un bras'],
      ['face-pull', 3, 15, 45], ['pompes', 2, 12, 60, 'Classiques'], ['farmer', 3, 40, 60, 'Un seul côté (suitcase)'],
      ['etir-pecs', 1, 30, 5], ['etir-epaules', 1, 30, 0],
    ]),
    T('t-express', 'Express midi : full body (30 min)', [
      ['tapis-course', 1, 300, 30, 'Footing facile'], ['gammes', 2, 30, 15, 'Montées de genoux'],
      ['squat-goblet', 3, 10, 60], ['pompes', 3, 12, 60, 'Classiques'], ['pont-ischios', 3, 12, 30, 'Unipodal'],
      ['rowing', 3, 10, 45, 'Haltère un bras'], ['dead-bug', 2, 10, 30], ['gainage-lat', 2, 30, 20, 'Classique'],
      ['etir-psoas', 1, 40, 0],
    ]),
    T('t-etirements', 'Étirements après la course', [
      ['etir-mollets', 1, 40, 5, 'Jambe tendue (gastrocnémien)'], ['etir-mollets', 1, 40, 5, 'Genou plié (soléaire)'],
      ['etir-quadri', 1, 40, 5], ['etir-ischios', 1, 40, 5, 'Allongé avec sangle'], ['etir-psoas', 1, 40, 5],
      ['etir-fessier', 1, 40, 5, 'Allongé'], ['etir-adducteurs', 1, 40, 5, 'Papillon'], ['genoux-poitrine', 1, 40, 5],
      ['posture-enfant', 1, 60, 0],
    ]),
  ];
})();
