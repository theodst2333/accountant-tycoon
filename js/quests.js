// Objectifs courts. Au cabinet, ils reviennent sans fin, toujours plus exigeants.
(function (root) {
  const ENGINE = typeof module !== 'undefined' ? require('./engine.js') : root.ENGINE;
  const CONTENT = typeof module !== 'undefined' ? require('./content-firm.js') : root.CONTENT;
  const VISIBLE = 3;
  const PAID_JOBS = ['babysitting', 'livreur', 'serveur', 'cours', 'saisie', 'declaration', 'bilan', 'mission'];

  const isTask = (event, ids) => event.type === 'task' && ids.includes(event.id);
  const count = (ids) => (event) => (isTask(event, ids) ? 1 : 0);
  const ofType = (type) => (event) => (event.type === type ? 1 : 0);
  const earned = (event) => (isTask(event, PAID_JOBS) ? event.pay : 0);
  const bought = (kind) => (event) => (event.type === 'buy' && event.kind === kind ? 1 : 0);
  const onSleep = (event) => isTask(event, ['dormir']);
  const onOtherActivity = (id) => (event) => event.type === 'task' && event.id !== id && event.id !== 'dormir';

  // chapters : parties de carrière concernées. Sans chapters : objectif du cabinet.
  // fixed : le but ne double pas. left : ce qu'il reste à acheter.
  const QUESTS = [
    { id: 'jobs', chapters: [0], text: 'Termine 3 petits boulots', target: 3, reward: 30, gain: count(PAID_JOBS) },
    { id: 'study', chapters: [0], text: 'Révise 4 fois', target: 4, reward: 40, gain: count(['reviser']) },
    { id: 'awake', chapters: [0], text: 'Gagne 200 € sans dormir', target: 200, reward: 60, gain: earned, reset: onSleep },
    { id: 'taps', chapters: [0], text: 'Touche la scène 20 fois pour accélérer', target: 20, reward: 30, gain: ofType('boost') },
    { id: 'shifts', chapters: [0], text: '3 services d\'affilée (siestes permises)', target: 3, reward: 90,
      gain: count(['serveur']), reset: onOtherActivity('serveur') },
    { id: 'scratch', chapters: [0, 1, 2], text: 'Gratte un ticket', target: 1, reward: 10, gain: ofType('scratch') },
    { id: 'entries', chapters: [1], text: 'Saisis 6 lots d\'écritures', target: 6, reward: 150, gain: count(['saisie']) },
    { id: 'vat', chapters: [1], text: 'Envoie 4 déclarations de TVA', target: 4, reward: 250, gain: count(['declaration']) },
    { id: 'study2', chapters: [1], text: 'Révise 8 fois', target: 8, reward: 200, gain: count(['reviser']) },
    { id: 'awake2', chapters: [1], text: 'Gagne 800 € sans dormir', target: 800, reward: 220, gain: earned, reset: onSleep },
    { id: 'streak', chapters: [2], text: '5 bilans d\'affilée (siestes permises)', target: 5, reward: 1200,
      gain: count(['bilan']), reset: onOtherActivity('bilan') },
    { id: 'advice', chapters: [2], text: 'Réussis 3 missions de conseil', target: 3, reward: 900, gain: count(['mission']) },
    { id: 'study3', chapters: [2], text: 'Révise 10 fois', target: 10, reward: 700, gain: count(['reviser']) },
    { id: 'recruit', text: 'Fais des recrutements', target: 10, seconds: 60, reward: 100, repeat: true, gain: ofType('hire') },
    { id: 'hands', text: 'Traite des dossiers à la main', target: 40, seconds: 45, reward: 100, repeat: true, gain: ofType('click') },
    { id: 'urgent', text: 'Encaisse des clients urgents', target: 2, seconds: 90, reward: 200, repeat: true, gain: ofType('client') },
    { id: 'decide', text: 'Tranche des dilemmes', target: 3, seconds: 90, reward: 200, repeat: true, gain: ofType('dilemma') },
    { id: 'clean', text: 'Choisis la voie honnête, sans écart', target: 3, seconds: 120, reward: 300, repeat: true,
      gain: (e) => (e.type === 'dilemma' && e.honest ? 1 : 0), reset: (e) => e.type === 'dilemma' && !e.honest },
    { id: 'placer', text: 'Lance des placements', target: 3, seconds: 60, reward: 200, repeat: true, gain: ofType('invest') },
    { id: 'table', text: 'Joue au Casino du Canton', target: 3, seconds: 45, reward: 100, repeat: true, gain: ofType('casino') },
    { id: 'sign', text: 'Signe un nouveau client', target: 1, seconds: 120, reward: 500, repeat: true, fixed: true,
      gain: bought('clients'), left: (firm) => CONTENT.clients.length - firm.clients.length },
    { id: 'furnish', text: 'Achète un objet de décoration', target: 1, seconds: 90, reward: 500, repeat: true, fixed: true,
      gain: bought('decor'), left: (firm) => CONTENT.decor.length - firm.decor.length },
    { id: 'conquer', text: 'Rachète un concurrent', target: 1, seconds: 150, reward: 1000, repeat: true, fixed: true,
      gain: bought('rivals'), left: (firm) => CONTENT.rivals.length - firm.rivals.length },
    { id: 'sprint', text: 'Recrute pendant une période à revenus doublés', target: 5, seconds: 120, reward: 300, repeat: true,
      gain: (e) => (e.type === 'hire' && e.boosted ? 1 : 0) },
  ];

  const createQuests = () => ({ done: [], progress: {}, level: {} });

  function phaseQuests(game) {
    if (!game.firm) return QUESTS.filter((q) => q.chapters?.includes(game.career.chapter));
    // Un objectif réussi passe en fin de file : on en voit toujours de nouveaux.
    const level = (q) => game.quests.level[q.id] || 0;
    return QUESTS.filter((q) => !q.chapters && (!q.left || q.left(game.firm) > 0))
      .sort((a, b) => level(a) - level(b));
  }

  function describe(game, quest) {
    const level = game.quests.level[quest.id] || 0;
    const target = quest.fixed ? quest.target : quest.target * 2 ** level;
    const progress = Math.min(target, game.quests.progress[quest.id] || 0);
    const income = game.firm ? ENGINE.incomePerSecond(game.firm) : 0;
    const reward = Math.round(Math.max(quest.reward, income * (quest.seconds || 0)));
    return { id: quest.id, text: quest.text, target, progress, reward, complete: progress >= target };
  }

  const active = (game) => phaseQuests(game)
    .filter((q) => !game.quests.done.includes(q.id))
    .slice(0, VISIBLE)
    .map((q) => describe(game, q));

  // Seuls les objectifs affichés avancent, et un objectif atteint le reste.
  function record(game, event) {
    const progress = active(game).filter((shown) => !shown.complete).reduce((acc, shown) => {
      const quest = QUESTS.find((q) => q.id === shown.id);
      if (quest.reset?.(event)) return { ...acc, [quest.id]: 0 };
      const gain = quest.gain(event);
      return gain ? { ...acc, [quest.id]: (acc[quest.id] || 0) + gain } : acc;
    }, game.quests.progress);
    return { ...game.quests, progress };
  }

  function claim(game, id) {
    const shown = active(game).find((q) => q.id === id);
    if (!shown?.complete) throw new Error('Objectif pas encore atteint');
    const quest = QUESTS.find((q) => q.id === id);
    const { [id]: claimed, ...progress } = game.quests.progress;
    const next = quest.repeat
      ? { ...game.quests, progress, level: { ...game.quests.level, [id]: (game.quests.level[id] || 0) + 1 } }
      : { ...game.quests, progress, done: [...game.quests.done, id] };
    if (game.firm) return { ...game, quests: next, firm: { ...game.firm, money: game.firm.money + shown.reward } };
    return { ...game, quests: next, career: { ...game.career, cash: game.career.cash + shown.reward } };
  }

  const API = { QUESTS, VISIBLE, createQuests, active, record, claim };

  if (typeof module !== 'undefined') module.exports = API;
  else root.QUESTS = API;
})(this);
