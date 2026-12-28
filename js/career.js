(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./career-data.js') : root.CAREER_DATA;

  const createCareer = () => ({
    chapter: 0,
    cash: DATA.START_CASH,
    savings: 0,
    saveRate: 0,
    energy: DATA.MAX_ENERGY,
    knowledge: 0,
    items: [],
    task: null,
    rentTimer: DATA.RENT_PERIOD,
    eventTimer: DATA.EVENT_PERIOD,
    eventId: null,
    seenEvents: [],
    message: null,
    done: false,
  });

  const clampEnergy = (value) => Math.max(0, Math.min(DATA.MAX_ENERGY, value));
  const findTask = (id) => DATA.tasks.find((t) => t.id === id);
  const owned = (state) => DATA.items.filter((item) => state.items.includes(item.id));

  function payOf(state, taskId) {
    const boost = owned(state).find((item) => item.boost?.task === taskId);
    return Math.round((findTask(taskId).pay || 0) * (boost ? boost.boost.factor : 1));
  }

  function start(state, taskId) {
    const task = findTask(taskId);
    if (!task || !task.chapters.includes(state.chapter)) throw new Error('Activité indisponible');
    if (state.task) throw new Error('Tu es déjà occupé');
    if ((task.needs || 0) > state.knowledge) throw new Error('Pas assez de connaissances');
    if (state.energy < task.energy) throw new Error('Trop fatigué');
    return { ...state, energy: state.energy - task.energy, task: { id: taskId, left: task.seconds }, message: null };
  }

  function finish(state) {
    const task = findTask(state.task.id);
    const pay = payOf(state, task.id);
    const aside = Math.round(pay * state.saveRate);
    const study = owned(state).reduce((factor, item) => factor * (item.studyFactor || 1), 1);
    const rest = task.rest ? task.rest + owned(state).reduce((sum, item) => sum + (item.restBonus || 0), 0) : 0;
    return {
      ...state,
      task: null,
      cash: state.cash + pay - aside,
      savings: state.savings + aside,
      knowledge: state.knowledge + Math.round((task.knowledge || 0) * study),
      energy: clampEnergy(state.energy + rest),
    };
  }

  function payRent(state) {
    const { rent, salary } = DATA.chapters[state.chapter];
    const cash = state.cash + salary;
    const savings = Math.round(state.savings * (1 + DATA.INTEREST));
    const fromCash = Math.min(cash, rent);
    const fromSavings = Math.min(savings, rent - fromCash);
    const unpaid = rent - fromCash - fromSavings;
    const bill = salary ? `Salaire +${salary} €, loyer −${rent} €.` : `Loyer payé : −${rent} €.`;
    return {
      ...state,
      cash: cash - fromCash,
      savings: savings - fromSavings,
      energy: unpaid > 0 ? clampEnergy(state.energy - DATA.BROKE_PENALTY) : state.energy,
      message: unpaid > 0 ? 'Loyer impayé : tu as appelé tes parents. Moral en baisse.' : bill,
      rentTimer: state.rentTimer + DATA.RENT_PERIOD,
    };
  }

  function offerEvent(state, rng) {
    const eligible = DATA.events.filter((e) => e.chapters.includes(state.chapter));
    const fresh = eligible.filter((e) => !state.seenEvents.includes(e.id));
    const pool = fresh.length ? fresh : eligible;
    const eventId = pool[Math.floor(rng() * pool.length)].id;
    return { ...state, eventId, eventTimer: DATA.EVENT_PERIOD, seenEvents: [...state.seenEvents, eventId].slice(-8) };
  }

  function tick(state, seconds, rng) {
    if (state.done) return state;
    const left = state.task ? state.task.left - seconds : 0;
    let next = {
      ...state,
      energy: clampEnergy(state.energy + DATA.ENERGY_REGEN * seconds),
      task: state.task ? { ...state.task, left } : null,
      rentTimer: state.rentTimer - seconds,
      eventTimer: state.eventId ? state.eventTimer : state.eventTimer - seconds,
    };
    if (next.task && left <= 0) next = finish(next);
    if (next.rentTimer <= 0) next = payRent(next);
    if (!next.eventId && next.eventTimer <= 0) next = offerEvent(next, rng);
    return next;
  }

  // Un tapotement fait gagner un peu de temps, sans jamais terminer seul l'activité.
  function boost(state) {
    if (!state.task) return state;
    return { ...state, task: { ...state.task, left: Math.max(0.1, state.task.left - DATA.TAP_SECONDS) } };
  }

  function choose(state, index) {
    const event = DATA.events.find((e) => e.id === state.eventId);
    const choice = event?.choices[index];
    if (!choice) throw new Error('Choix inconnu');
    return {
      ...state,
      cash: Math.max(0, state.cash + (choice.cash || 0)),
      savings: state.savings + (choice.savings || 0),
      energy: clampEnergy(state.energy + (choice.energy || 0)),
      knowledge: state.knowledge + (choice.knowledge || 0),
      eventId: null,
    };
  }

  function setSaveRate(state, saveRate) {
    if (!DATA.saveRates.includes(saveRate)) throw new Error('Ce taux d\'épargne n\'existe pas');
    return { ...state, saveRate };
  }

  function buyItem(state, itemId) {
    const item = DATA.items.find((i) => i.id === itemId);
    if (!item) throw new Error('Objet inconnu');
    if (state.items.includes(itemId)) throw new Error('Tu l\'as déjà');
    if (state.cash < item.price) throw new Error('Pas assez d\'argent sur le compte courant');
    return { ...state, cash: state.cash - item.price, items: [...state.items, itemId] };
  }

  function canGraduate(state) {
    const { knowledge, fee } = DATA.chapters[state.chapter];
    return !state.done && state.knowledge >= knowledge && state.cash + state.savings >= fee;
  }

  function graduate(state) {
    if (!canGraduate(state)) throw new Error('Pas encore prêt');
    const { fee } = DATA.chapters[state.chapter];
    const fromSavings = Math.min(state.savings, fee);
    const paid = { ...state, savings: state.savings - fromSavings, cash: state.cash - (fee - fromSavings) };
    const last = state.chapter === DATA.chapters.length - 1;
    return {
      ...paid,
      chapter: last ? state.chapter : state.chapter + 1,
      done: last,
      knowledge: 0,
      task: null,
      eventId: null,
      rentTimer: DATA.RENT_PERIOD,
      message: null,
    };
  }

  // Absent : le salaire tombe, l'énergie revient, et aucun loyer ne creuse de dette.
  function away(state, seconds) {
    const elapsed = Math.min(Math.max(0, seconds), DATA.AWAY_CAP_SECONDS);
    if (state.done || elapsed < DATA.RENT_PERIOD) return state;
    const { rent, salary } = DATA.chapters[state.chapter];
    const gain = Math.max(0, salary - rent) * Math.floor(elapsed / DATA.RENT_PERIOD);
    const rested = state.task ? finish(state) : state;
    return { ...rested, energy: DATA.MAX_ENERGY, cash: rested.cash + gain };
  }

  const CAREER = {
    createCareer, payOf, start, tick, choose, setSaveRate, buyItem, canGraduate, graduate, away, boost,
  };

  if (typeof module !== 'undefined') module.exports = CAREER;
  else root.CAREER = CAREER;
})(this);
