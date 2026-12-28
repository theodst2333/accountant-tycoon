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
    CLIENT_CLICKS: 50,
    CLIENT_SECONDS: 90,
  };

  if (typeof module !== 'undefined') module.exports = DATA;
  else root.DATA = DATA;
})(this);
