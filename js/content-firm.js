// Contenu du cabinet : clients à collectionner, objets, concurrents, pays et dilemmes.
(function (root) {
  // bonus.all : revenus ; bonus.click : toucher la scène ; bonus.offline : heures hors ligne en plus.
  const clients = [
    { id: 'nadia', name: 'Nadia', job: 'Boulangère', cost: 500, bonus: { all: 0.05 }, story: 'Ta toute première cliente. Elle paie en honoraires et en croissants.' },
    { id: 'vrac', name: 'M. Vrac', job: 'Garagiste', cost: 2000, bonus: { click: 0.5 }, story: 'Son carton à pizza a désormais un intercalaire. Un seul.' },
    { id: 'chabot', name: 'Mme Chabot', job: 'Fleuriste', cost: 1e4, bonus: { all: 0.05 }, story: 'Elle s\'excuse encore, mais avec un bouquet.' },
    { id: 'gerard', name: 'Gérard', job: 'Trésorier du club de foot', cost: 4e4, bonus: { all: 0.05 }, story: 'La caisse de la buvette tombe juste. Il a pleuré.' },
    { id: 'samir', name: 'Samir', job: 'Plombier', cost: 1.5e5, bonus: { click: 0.5 }, story: 'Ses tickets sont enfin nets. Il a acheté un scanner étanche.' },
    { id: 'lemoine', name: 'Dr Lemoine', job: 'Kinésithérapeute', cost: 8e5, bonus: { all: 0.1 }, story: 'Vingt onglets, tous cohérents. Un exploit médical.' },
    { id: 'kevin', name: 'Kévin', job: 'Fondateur de start-up', cost: 4e6, bonus: { all: 0.1 }, story: 'Il a des clients. De vrais. Il n\'en revient pas.' },
    { id: 'baron', name: 'Le Baron', job: 'Promoteur immobilier', cost: 3e7, bonus: { all: 0.15 }, story: 'Entre nous, il est devenu presque fréquentable.' },
    { id: 'mairie', name: 'La mairie', job: 'Marché public', cost: 4e8, bonus: { offline: 2 }, story: 'Trois cents pages d\'appel d\'offres. Tu as gagné.' },
    { id: 'club', name: 'Olympique du Canton', job: 'Club professionnel', cost: 5e9, bonus: { all: 0.2 }, story: 'Les primes de but ont enfin un compte comptable.' },
    { id: 'studio', name: 'Studio Pixel', job: 'Éditeur de jeux vidéo', cost: 6e10, bonus: { all: 0.2 }, story: 'Ils veulent faire un jeu sur la comptabilité. Personne n\'y croit.' },
    { id: 'multi', name: 'Globex', job: 'Multinationale', cost: 1e12, bonus: { all: 0.5 }, story: 'Ils ont lu tes rapports. Jusqu\'au bout.' },
  ];

  const decor = [
    { id: 'plante', name: 'Plante géante', cost: 800, bonus: { click: 0.25 }, text: 'Quelqu\'un finira par l\'arroser.' },
    { id: 'expresso', name: 'Machine à expresso', cost: 1.5e4, bonus: { all: 0.05 }, text: 'La productivité a une odeur.' },
    { id: 'canape', name: 'Canapé', cost: 2e5, bonus: { offline: 2 }, text: 'On reste volontiers plus tard.' },
    { id: 'babyfoot', name: 'Baby-foot', cost: 3e6, bonus: { all: 0.08 }, text: 'Interdit pendant la période fiscale. Personne n\'écoute.' },
    { id: 'aquarium', name: 'Aquarium', cost: 5e7, bonus: { click: 1 }, text: 'Le poisson s\'appelle Amortissement.' },
    { id: 'trophee', name: 'Vitrine à trophées', cost: 2e9, bonus: { all: 0.15 }, text: '« Cabinet de l\'année », décerné par un cousin.' },
  ];

  const rivals = [
    { id: 'duchiffre', name: 'Cabinet Duchiffre', cost: 5e4, text: 'Trois associés, un fax, beaucoup de dossiers.' },
    { id: 'addition', name: 'Addition & Fils', cost: 2e6, text: 'Le fils voulait faire du théâtre. Tout le monde est soulagé.' },
    { id: 'bilanexpress', name: 'BilanExpress', cost: 8e7, text: 'Des bilans en 24 h. Certains sont même justes.' },
    { id: 'fiducia', name: 'Groupe Fiducia', cost: 3e9, text: 'Quarante bureaux et une très grande plante.' },
    { id: 'quatre', name: 'Les Quatre Très Grands', cost: 2e11, text: 'Ils étaient quatre. Maintenant ils sont à toi.' },
  ];

  // Un pays s'ouvre à chaque fusion, dans cet ordre. Son bonus est définitif.
  const countries = [
    { id: 'belgique', name: 'Belgique', bonus: { click: 0.5 }, text: 'Septante dossiers, nonante factures : toucher la scène rapporte plus.' },
    { id: 'suisse', name: 'Suisse', bonus: { offline: 4 }, text: 'Tout est calme et ponctuel, même les clients.' },
    { id: 'quebec', name: 'Québec', bonus: { all: 0.25 }, text: 'Les impôts s\'appellent autrement. Ils font aussi mal.' },
    { id: 'japon', name: 'Japon', bonus: { all: 0.35 }, text: 'Aucun justificatif ne manque. Jamais.' },
    { id: 'bresil', name: 'Brésil', bonus: { all: 0.5 }, text: 'Une fiscalité si riche qu\'il faut un étage entier.' },
    { id: 'lune', name: 'Base lunaire', bonus: { all: 1 }, text: 'Premier cabinet en orbite. La TVA y reste à préciser.' },
  ];

  // Effets : seconds = secondes de revenus gagnées ou perdues ; risk : pression fiscale ; rush : secondes à revenus doublés.
  const honest = (label, outcome, effects) => ({ label, outcome, ...effects });
  const dilemma = (id, client, title, text, first, second) => ({ id, client, title, text, choices: [first, second] });
  const dilemmas = [
    dilemma('repas', 'vrac', 'Le repas « professionnel »', 'M. Vrac veut passer en charges la communion de sa fille.',
      honest('Refuser gentiment', 'Il boude, puis te recommande à son beau-frère.', { rush: 20 }),
      honest('Laisser passer', 'Il est ravi. Ton dossier, moins.', { seconds: 90, risk: 1 })),
    dilemma('four', 'nadia', 'Le four a lâché', 'Nadia a besoin d\'un dossier de prêt avant lundi.',
      honest('Y passer le week-end', 'Prêt accordé. Tout le quartier en parle.', { seconds: -20, rush: 45 }),
      honest('La renvoyer vers sa banque', 'Elle comprend. Toi, un peu moins.', { seconds: 20 })),
    dilemma('lettre', 'kevin', 'La lettre d\'intention', 'Kévin veut compter en ventes un mail qui disait « Intéressant ! ».',
      honest('Expliquer ce qu\'est une vente', '« Donc il faut que quelqu\'un paie ? »', { rush: 25 }),
      honest('Gonfler le prévisionnel', 'Le graphique monte. Ton inquiétude aussi.', { seconds: 120, risk: 1 })),
    dilemma('antidate', 'baron', 'Entre nous…', 'Le Baron aimerait dater une facture de l\'an dernier.',
      honest('Refuser net', 'Il respecte ça. Bizarrement.', { rush: 30 }),
      honest('Regarder ailleurs', 'Des honoraires « exceptionnels » arrivent.', { seconds: 300, risk: 2 })),
    dilemma('roses', 'chabot', 'La Saint-Valentin', '900 roses vendues, rien de noté.',
      honest('Tout reconstituer', 'Trois heures de tickets et de pétales.', { seconds: -15, rush: 30, calm: 1 }),
      honest('Estimer au doigt mouillé', 'Ça tombe très rond.', { seconds: 45, risk: 1 })),
    dilemma('buvette', 'gerard', 'Les 63 € manquants', 'Gérard n\'en dort plus.',
      honest('Chercher avec lui', 'C\'était la tournée du gardien.', { rush: 30 }),
      honest('« Mets ça en divers »', 'Il le répète à l\'assemblée générale.', { seconds: 30, risk: 1 })),
    dilemma('troc', 'samir', 'Échange de services', 'Samir répare ta fuite contre une remise.',
      honest('Deux vraies factures', 'Tu en es presque ému.', { seconds: -10, calm: 1 }),
      honest('Troc discret', 'La fuite s\'arrête. Le malaise commence.', { seconds: 60, risk: 1 })),
    dilemma('dimanche', null, 'Dimanche, 23 h', '« Juste une petite question. » Quatre écrans.',
      honest('Répondre tout de suite', 'Le client est conquis.', { rush: 30 }),
      honest('Répondre lundi', 'La question s\'était résolue toute seule.', { calm: 1 })),
    dilemma('cadeau', null, 'Un colis', 'Un client t\'envoie six bouteilles avant la clôture.',
      honest('Les renvoyer', 'Ton indépendance est intacte.', { calm: 1 }),
      honest('Les garder', 'Excellent cru. Mauvaise idée.', { seconds: 60, risk: 1 })),
    dilemma('revue', null, 'Revue qualité', 'Ton équipe propose de tout relire avant envoi.',
      honest('Payer les heures', 'Deux erreurs évitées.', { seconds: -45, calm: 2 }),
      honest('Envoyer comme ça', 'C\'est parti. On verra.', { seconds: 30, risk: 1 })),
    dilemma('forfait', null, 'Le forfait illimité', 'Un prospect veut tout, tout le temps, pour un petit prix.',
      honest('Refuser', 'L\'équipe t\'applaudit.', { rush: 20 }),
      honest('Accepter', 'L\'argent rentre. Les appels aussi.', { seconds: 100 })),
    dilemma('logiciel', null, 'Panne le jour J', 'Le logiciel tombe la veille des échéances.',
      honest('Faire venir un expert', 'Réparé en une heure.', { seconds: -30, rush: 30 }),
      honest('Tout saisir à la main', 'Une nuit mémorable.', { seconds: 20 })),
  ];

  const CONTENT = { clients, decor, rivals, countries, dilemmas };

  if (typeof module !== 'undefined') module.exports = CONTENT;
  else root.CONTENT = CONTENT;
})(this);
