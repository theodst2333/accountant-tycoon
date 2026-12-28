(function (root) {
  const chapters = [
    { title: 'Étudiant', goal: 'Décrocher le DCG', knowledge: 100, fee: 600, rent: 90, salary: 0,
      story: 'Une chambre de 9 m², un loyer, et un diplôme à payer.' },
    { title: 'Alternant', goal: 'Décrocher le DSCG', knowledge: 220, fee: 2500, rent: 160, salary: 220,
      story: 'Premier salaire ! Il disparaît presque entièrement dans le loyer.' },
    { title: 'Collaborateur', goal: 'Obtenir le DEC et ouvrir ton cabinet', knowledge: 420, fee: 9000, rent: 320, salary: 650,
      story: 'Des bilans le jour, le mémoire la nuit, et un apport à réunir.' },
  ];

  const tasks = [
    { id: 'babysitting', chapters: [0], name: 'Baby-sitting', pay: 25, energy: 15, seconds: 4 },
    { id: 'livreur', chapters: [0], name: 'Livreur à vélo', pay: 45, energy: 30, seconds: 6 },
    { id: 'serveur', chapters: [0], name: 'Serveur le soir', pay: 70, energy: 45, seconds: 10 },
    { id: 'cours', chapters: [0], name: 'Cours particuliers de compta', pay: 80, energy: 25, seconds: 8, needs: 40 },
    { id: 'saisie', chapters: [1], name: 'Saisie des écritures', pay: 90, energy: 20, seconds: 5 },
    { id: 'declaration', chapters: [1], name: 'Déclarations de TVA', pay: 190, energy: 35, seconds: 8, needs: 60 },
    { id: 'bilan', chapters: [2], name: 'Boucler un bilan', pay: 420, energy: 30, seconds: 8 },
    { id: 'mission', chapters: [2], name: 'Mission de conseil', pay: 900, energy: 50, seconds: 14, needs: 150 },
    { id: 'reviser', chapters: [0, 1, 2], name: 'Réviser', knowledge: 10, energy: 20, seconds: 5 },
    { id: 'dormir', chapters: [0, 1, 2], name: 'Dormir', rest: 35, energy: 0, seconds: 10 },
  ];

  const items = [
    { id: 'velo', name: 'Vélo d\'occasion', price: 150, boost: { task: 'livreur', factor: 1.5 }, text: 'Livraisons mieux payées (×1,5).' },
    { id: 'matelas', name: 'Vrai matelas', price: 250, restBonus: 20, text: 'Dormir rend 20 d\'énergie en plus.' },
    { id: 'ordi', name: 'Ordinateur portable', price: 400, studyFactor: 1.5, text: 'Réviser rapporte moitié plus.' },
  ];

  const events = typeof module !== 'undefined' ? require('./events-data.js') : root.EVENTS;

  const CAREER_DATA = {
    chapters,
    tasks,
    items,
    events,
    saveRates: [0, 0.25, 0.5],
    RENT_PERIOD: 60,
    EVENT_PERIOD: 45,
    INTEREST: 0.02,
    ENERGY_REGEN: 0.5,
    BROKE_PENALTY: 30,
    MAX_ENERGY: 100,
    AWAY_CAP_SECONDS: 8 * 3600,
    START_CASH: 60,
    TAP_SECONDS: 0.4,
  };

  if (typeof module !== 'undefined') module.exports = CAREER_DATA;
  else root.CAREER_DATA = CAREER_DATA;
})(this);
