// La prochaine action conseillée, jusqu'au DCG. Dans l'ordre : loyer, diplôme, révisions, argent.
(function (root) {
  const isNode = typeof module !== 'undefined';
  const CAREER_DATA = isNode ? require('./career-data.js') : root.CAREER_DATA;
  const CAREER = isNode ? require('./career.js') : root.CAREER;

  const URGENT_SECONDS = 25;

  const advice = (text, target = null, urgent = false) => ({ text, target, urgent });
  const euros = (value) => `${Math.ceil(value).toLocaleString('fr-FR')} €`;

  const tasksOf = (state) => CAREER_DATA.tasks.filter((t) => t.chapters.includes(state.chapter));

  // Le petit boulot le mieux payé par point d'énergie, parmi ceux qu'on peut faire tout de suite.
  function bestJob(state) {
    return tasksOf(state)
      .filter((t) => t.pay && (t.needs || 0) <= state.knowledge && t.energy <= state.energy)
      .sort((a, b) => CAREER.payOf(state, b.id) / b.energy - CAREER.payOf(state, a.id) / a.energy)[0];
  }

  function sleep(reason, urgent = false) {
    return advice(`${reason} Dors pour récupérer de l'énergie.`, { row: 'Dormir' }, urgent);
  }

  function work(state, reason, urgent = false) {
    const job = bestJob(state);
    if (!job) return sleep(reason, urgent);
    return advice(`${reason} Fais « ${job.name} ».`, { row: job.name }, urgent);
  }

  function student(state) {
    const chapter = CAREER_DATA.chapters[state.chapter];
    if (state.eventId) return advice('Un imprévu ! Choisis une réponse sur le dessin.');
    const money = state.cash + state.savings;
    const unpaid = chapter.rent - money - chapter.salary;
    const soon = state.rentTimer <= URGENT_SECONDS;
    if (state.task) {
      const warning = unpaid > 0 && soon;
      const text = warning ? `Loyer dans ${Math.ceil(state.rentTimer)} s : touche le dessin pour finir plus vite.`
        : 'En cours. Toucher le dessin accélère.';
      return advice(text, { scene: true }, warning);
    }
    if (unpaid > 0) {
      return work(state, `Loyer dans ${Math.ceil(state.rentTimer)} s, il te manque ${euros(unpaid)}.`, soon);
    }
    if (CAREER.canGraduate(state)) return advice('Tu es prêt : touche le bouton jaune pour passer le diplôme.', { goal: true });
    const missing = chapter.knowledge - state.knowledge;
    if (missing > 0) {
      const study = tasksOf(state).find((t) => t.knowledge);
      const reason = `Il te manque ${missing} connaissances.`;
      return state.energy >= study.energy ? advice(`${reason} Révise.`, { row: study.name }) : sleep(reason);
    }
    return work(state, `Il te manque ${euros(chapter.fee - money)} pour le diplôme.`);
  }

  // Rien après le DCG : le guide se tait.
  const GUIDE = { advise: (game) => (!game.firm && game.career.chapter === 0 ? student(game.career) : null) };

  if (isNode) module.exports = GUIDE;
  else root.GUIDE = GUIDE;
})(this);
