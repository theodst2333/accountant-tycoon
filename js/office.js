// Achats de collection, dilemmes, périodes fiscales et cadeau quotidien.
(function (root) {
  const isNode = typeof module !== 'undefined';
  const CONTENT = isNode ? require('./content-firm.js') : root.CONTENT;
  const ENGINE = isNode ? require('./engine.js') : root.ENGINE;

  const DILEMMA_EVERY = 100;
  const SEEN_KEPT = 30;
  const SEASON_EVERY = 240;
  const SEASON_SECONDS = 40;
  const AUDIT_RISK = 3;
  const MIN_AMOUNT = 100;
  const MAX_STREAK = 7;

  const audit = (risk) => ({
    id: 'audit', client: null, title: 'Contrôle fiscal',
    text: 'Une personne très calme avec une sacoche. Tes raccourcis remontent à la surface.',
    choices: [
      { label: 'Ouvrir les armoires', outcome: 'Amende payée, conscience remise à zéro.', seconds: -90 * risk, calm: risk },
      { label: 'Prendre un avocat', outcome: 'Moins cher, mais un dossier reste sous surveillance.', seconds: -60 * risk, calm: risk - 1 },
    ],
  });

  function dilemmaOf(state) {
    if (!state.dilemmaId) return null;
    return state.dilemmaId === 'audit' ? audit(state.risk) : CONTENT.dilemmas.find((d) => d.id === state.dilemmaId);
  }

  function buyItem(state, kind, id) {
    const item = CONTENT[kind].find((entry) => entry.id === id);
    if (!item) throw new Error('Inconnu');
    if (state[kind].includes(id)) throw new Error('Déjà acquis');
    if (state.money < item.cost) throw new Error('Pas assez d\'argent');
    return { ...state, money: state.money - item.cost, [kind]: [...state[kind], id] };
  }

  function pickDilemma(state, rng) {
    if (state.risk >= AUDIT_RISK) return 'audit';
    const eligible = CONTENT.dilemmas
      .filter((d) => (!d.client || state.clients.includes(d.client)) && state.lifetime >= d.from);
    const fresh = eligible.filter((d) => !state.seen.includes(d.id));
    // Tous vus : on reprend les plus anciens, jamais ceux qui viennent de passer.
    const oldest = [...eligible].sort((a, b) => state.seen.indexOf(a.id) - state.seen.indexOf(b.id));
    const pool = fresh.length ? fresh : oldest.slice(0, Math.ceil(oldest.length / 3));
    return pool[Math.floor(rng() * pool.length)].id;
  }

  // Temps de jeu actif seulement : rien de tout cela n'avance hors ligne.
  function tick(state, seconds, rng) {
    let next = {
      ...state,
      boostLeft: Math.max(0, state.boostLeft - seconds),
      seasonIn: state.seasonIn - seconds,
      dilemmaIn: state.dilemmaId ? state.dilemmaIn : state.dilemmaIn - seconds,
    };
    if (next.seasonIn <= 0) next = { ...next, seasonIn: SEASON_EVERY, boostLeft: Math.max(next.boostLeft, SEASON_SECONDS) };
    if (!next.dilemmaId && next.dilemmaIn <= 0) {
      const dilemmaId = pickDilemma(next, rng);
      next = { ...next, dilemmaId, dilemmaIn: DILEMMA_EVERY, seen: [...next.seen, dilemmaId].slice(-SEEN_KEPT) };
    }
    return next;
  }

  function amountFor(state, seconds) {
    if (!seconds) return 0;
    const value = Math.max(MIN_AMOUNT, ENGINE.incomePerSecond(state) * Math.abs(seconds));
    return Math.sign(seconds) * Math.round(value);
  }

  function choose(state, index) {
    const choice = dilemmaOf(state)?.choices[index];
    if (!choice) throw new Error('Choix inconnu');
    return {
      ...state,
      money: Math.max(0, state.money + amountFor(state, choice.seconds)),
      risk: Math.max(0, state.risk + (choice.risk || 0) - (choice.calm || 0)),
      boostLeft: state.boostLeft + (choice.rush || 0),
      dilemmaId: null,
    };
  }

  const dayNumber = (day) => Math.round(Date.parse(`${day}T00:00:00Z`) / 86400000);

  function dailyReward(game, today) {
    const { day, streak } = game.daily;
    if (day && dayNumber(today) <= dayNumber(day)) return null;
    const next = day && dayNumber(today) - dayNumber(day) === 1 ? streak + 1 : 1;
    const level = Math.min(MAX_STREAK, next);
    const amount = game.firm
      ? Math.round(Math.max(MIN_AMOUNT, ENGINE.incomePerSecond(game.firm) * 60) * level)
      : 20 * level;
    return { streak: next, amount };
  }

  function claimDaily(game, today) {
    const reward = dailyReward(game, today);
    if (!reward) throw new Error('Cadeau déjà pris aujourd\'hui');
    const daily = { day: today, streak: reward.streak };
    if (game.firm) return { ...game, daily, firm: { ...game.firm, money: game.firm.money + reward.amount } };
    return { ...game, daily, career: { ...game.career, cash: game.career.cash + reward.amount } };
  }

  const OFFICE = { AUDIT_RISK, buyItem, tick, choose, dilemmaOf, amountFor, dailyReward, claimDaily };

  if (isNode) module.exports = OFFICE;
  else root.OFFICE = OFFICE;
})(this);
