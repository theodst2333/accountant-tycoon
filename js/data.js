(function (root) {
  const generators = [
    { id: 'camarade', name: 'Camarade de promo', cost: 15, rate: 0.5, text: 'Relit tes écritures contre un café.' },
    { id: 'tableur', name: 'Tableur à macros', cost: 100, rate: 3, text: 'Personne ne sait comment il marche. Il marche.' },
    { id: 'stagiaire', name: 'Stagiaire', cost: 1100, rate: 16, text: 'Motivé, à l\'heure, cherche encore la photocopieuse.' },
    { id: 'collaborateur', name: 'Collaborateur', cost: 12000, rate: 90, text: 'Boucle des bilans et soupire avec élégance.' },
    { id: 'chef', name: 'Chef de mission', cost: 1.3e5, rate: 500, text: 'Dit « je gère ». Et gère, c\'est troublant.' },
    { id: 'associe', name: 'Expert-comptable associé', cost: 1.4e6, rate: 2800, text: 'Signe vite, lit d\'abord.' },
    { id: 'agence', name: 'Agence de quartier', cost: 2e7, rate: 16000, text: 'Entre la boulangerie et l\'opticien.' },
    { id: 'regional', name: 'Bureau régional', cost: 3.3e8, rate: 95000, text: 'Avec une plante verte que quelqu\'un arrose.' },
    { id: 'national', name: 'Réseau national', cost: 5.1e9, rate: 6e5, text: 'La même moquette de Lille à Nice.' },
    { id: 'mondial', name: 'Filiale internationale', cost: 7.5e10, rate: 4e6, text: 'Il fait toujours jour quelque part pour un bilan.' },
    { id: 'continent', name: 'Siège continental', cost: 1.2e12, rate: 2.4e7, text: 'Un étage par fuseau horaire.' },
    { id: 'satellite', name: 'Satellite comptable', cost: 2e13, rate: 1.5e8, text: 'Il voit les tickets de caisse depuis l\'espace.' },
    { id: 'usine', name: 'Usine à bilans', cost: 4e14, rate: 1e9, text: 'Des bilans à la chaîne, encore tièdes.' },
    { id: 'orbite', name: 'Station orbitale', cost: 9e15, rate: 7e9, text: 'En apesanteur, les actifs et les passifs s\'équilibrent seuls.' },
    { id: 'mars', name: 'Cabinet martien', cost: 2e17, rate: 5e10, text: 'Aucun contrôleur à moins de 55 millions de kilomètres.' },
    { id: 'quantique', name: 'Ordinateur quantique', cost: 6e18, rate: 4e11, text: 'Le compte est à la fois juste et faux.' },
    { id: 'temps', name: 'Bureau temporel', cost: 2e20, rate: 3.5e12, text: 'Il rend la liasse avant qu\'on la demande.' },
  ];

  // Les spécialisations (keep) survivent à une fusion.
  const upgrades = [
    { id: 'paie', name: 'Pôle paie', cost: 1000, all: 1.5, keep: true, text: 'Production ×1,5.' },
    { id: 'audit', name: 'Pôle audit', cost: 5e4, all: 2, keep: true, requires: 'paie', text: 'Production ×2.' },
    { id: 'conseil', name: 'Pôle conseil', cost: 2e6, all: 2, keep: true, requires: 'audit', text: 'Production ×2. Mêmes chiffres, plus de slides.' },
    { id: 'ecran', name: 'Deuxième écran', cost: 200, click: 2, text: 'Clic ×2.' },
    { id: 'ruban', name: 'Calculatrice à ruban', cost: 2500, click: 3, text: 'Clic ×3. Le bruit impose le respect.' },
    { id: 'clavier', name: 'Raccourcis clavier', cost: 3e4, click: 3, text: 'Clic ×3.' },
    { id: 'ocr', name: 'Lecture automatique des factures', cost: 8e5, all: 1.5, text: 'Production ×1,5.' },
    { id: 'ia', name: 'Assistant IA', cost: 1.5e8, all: 2, text: 'Production ×2. Il demande quand même le justificatif.' },
    { id: 'qualite', name: 'Label qualité', cost: 4e9, all: 1.5, text: 'Production ×1,5.' },
    { id: 'gants', name: 'Gants de frappe', cost: 6e10, click: 5, text: 'Clic ×5.' },
    { id: 'academie', name: 'Académie maison', cost: 8e11, all: 2, text: 'Production ×2.' },
    { id: 'predictif', name: 'Comptabilité prédictive', cost: 3e13, all: 2, text: 'Production ×2.' },
    { id: 'doigt', name: 'Doigt d\'or', cost: 5e14, click: 10, text: 'Clic ×10.' },
    { id: 'marque', name: 'Marque mondiale', cost: 7e15, all: 2, text: 'Production ×2.' },
    { id: 'blockchain', name: 'Registre infalsifiable', cost: 3e17, all: 2, text: 'Production ×2.' },
    { id: 'telepathie', name: 'Saisie par la pensée', cost: 8e18, all: 3, text: 'Production ×3.' },
    { id: 'infini', name: 'Tableur infini', cost: 5e20, all: 3, text: 'Production ×3.' },
  ];

  const ranks = [
    [0, 'Jeune cabinet'],
    [500, 'Cabinet de quartier'],
    [1e4, 'Cabinet qui tourne'],
    [2.5e5, 'Cabinet installé'],
    [5e6, 'Cabinet reconnu'],
    [2.5e8, 'Groupe régional'],
    [2e10, 'CEO d\'un cabinet national'],
    [1e13, 'CEO du premier cabinet mondial'],
    [1e15, 'Magnat de la comptabilité'],
    [1e17, 'Conseiller des chefs d\'État'],
    [1e19, 'Gardien de la TVA mondiale'],
    [1e21, 'Cabinet interplanétaire'],
    [1e23, 'Légende du chiffre'],
  ];

  const clients = [
    { name: 'M. Vrac', text: 'débarque avec son carton à pizza. Tout est dedans. Même la pizza.' },
    { name: 'Nadia', text: 'appelle à 5 h : le four va bien, mais la TVA l\'inquiète.' },
    { name: 'Kévin', text: 'a enfin vendu quelque chose et veut fêter ça avec un bilan.' },
    { name: 'Gérard', text: 'a retrouvé les 63 € de la buvette. Il faut l\'écrire vite.' },
    { name: 'Dr Lemoine', text: 'envoie un quinzième onglet, urgent et très coloré.' },
    { name: 'Le Baron', text: 'a une question « entre nous ». Tu la factures au tarif fort.' },
  ];

  const DATA = {
    generators,
    upgrades,
    ranks,
    clients,
    COST_GROWTH: 1.15,
    MILESTONE_EVERY: 25,
    MILESTONE_FACTOR: 2,
    CLICK_INCOME_SHARE: 0.02,
    OFFLINE_CAP_SECONDS: 8 * 3600,
    PRESTIGE_UNIT: 1e6,
    PRESTIGE_BONUS: 0.05,
    COUNTRY_GROWTH: 8,
    CLIENT_CLICKS: 50,
    CLIENT_SECONDS: 90,
  };

  if (typeof module !== 'undefined') module.exports = DATA;
  else root.DATA = DATA;
})(this);
