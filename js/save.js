(function (root) {
  const isNode = typeof module !== 'undefined';
  const DATA = isNode ? require('./data.js') : root.DATA;
  const ENGINE = isNode ? require('./engine.js') : root.ENGINE;
  const CAREER_DATA = isNode ? require('./career-data.js') : root.CAREER_DATA;
  const CAREER = isNode ? require('./career.js') : root.CAREER;
  const LOTTERY = isNode ? require('./lottery.js') : root.LOTTERY;

  const QUESTS = isNode ? require('./quests.js') : root.QUESTS;
  const LOOK = isNode ? require('./look.js') : root.LOOK;
  const CONTENT = isNode ? require('./content-firm.js') : root.CONTENT;
  const META = isNode ? require('./meta.js') : root.META;
  const RISK = isNode ? require('./risk.js') : root.RISK;

  const amount = (value) => (Number.isFinite(value) && value > 0 ? value : 0);
  const knownOnly = (list, catalogue) => (Array.isArray(list)
    ? catalogue.map((entry) => entry.id).filter((id) => list.includes(id))
    : []);

  // La sauvegarde vient du navigateur : on ne garde que ce qui est connu et valide.
  function cleanInvestments(raw) {
    return RISK.INVESTMENTS.flatMap((type) => {
      const found = Array.isArray(raw) ? raw.find((i) => i?.id === type.id) : null;
      if (!found || !type.outcomes.some(([factor]) => factor === found.factor)) return [];
      return [{ id: type.id, stake: amount(found.stake), left: Math.min(type.seconds, amount(found.left)), factor: found.factor }];
    }).slice(0, RISK.MAX_RUNNING);
  }

  function cleanHand(raw) {
    const valid = (cards) => Array.isArray(cards) && cards.length > 0 && cards.every((c) => Number.isInteger(c) && c >= 1 && c <= 13);
    if (!raw || !valid(raw.player) || !valid(raw.dealer)) return null;
    return { stake: amount(raw.stake), player: raw.player, dealer: raw.dealer };
  }

  function cleanFirm(raw) {
    const owned = Object.fromEntries(DATA.generators
      .map((g) => [g.id, Math.floor(amount(raw.owned?.[g.id]))])
      .filter(([, count]) => count > 0));
    const count = (value) => Math.floor(amount(value));
    return {
      ...META.firmDefaults(),
      clients: knownOnly(raw.clients, CONTENT.clients),
      decor: knownOnly(raw.decor, CONTENT.decor),
      rivals: knownOnly(raw.rivals, CONTENT.rivals),
      merges: Math.min(CONTENT.countries.length, count(raw.merges)),
      risk: count(raw.risk),
      seen: Array.isArray(raw.seen) ? raw.seen.filter((id) => CONTENT.dilemmas.some((d) => d.id === id)).slice(-30) : [],
      // Un gain de casino resté en attente est versé au chargement.
      money: amount(raw.money) + amount(raw.pending),
      investments: cleanInvestments(raw.investments),
      hand: cleanHand(raw.hand),
      run: amount(raw.run),
      lifetime: amount(raw.lifetime),
      prestige: Math.floor(amount(raw.prestige)),
      owned,
      upgrades: knownOnly(raw.upgrades, DATA.upgrades),
    };
  }

  function cleanCareer(raw) {
    const chapter = Math.min(CAREER_DATA.chapters.length - 1, Math.floor(amount(raw.chapter)));
    const task = CAREER_DATA.tasks.find((t) => t.id === raw.task?.id && t.chapters.includes(chapter));
    return {
      ...CAREER.createCareer(),
      chapter,
      cash: amount(raw.cash),
      savings: amount(raw.savings),
      saveRate: CAREER_DATA.saveRates.includes(raw.saveRate) ? raw.saveRate : 0,
      energy: Math.min(CAREER_DATA.MAX_ENERGY, amount(raw.energy)),
      knowledge: amount(raw.knowledge),
      items: knownOnly(raw.items, CAREER_DATA.items),
      seenEvents: knownOnly(raw.seenEvents, CAREER_DATA.events),
      task: task ? { id: task.id, left: Math.min(task.seconds, amount(raw.task.left)) } : null,
      done: raw.done === true,
    };
  }

  // Le gain est recalculé à partir du barème : une valeur inventée est refusée.
  function cleanTicket(raw) {
    const type = LOTTERY.TICKETS.find((t) => t.id === raw?.id);
    const factor = type && [0, ...type.outcomes.map(([f]) => f)].find((f) => f === raw.factor);
    const cells = Array.isArray(raw?.cells) ? raw.cells.filter((c) => LOTTERY.SYMBOLS.includes(c)) : [];
    if (factor === undefined || cells.length !== LOTTERY.CELLS) return null;
    const price = amount(raw.price);
    return { id: type.id, price, factor, prize: price * factor, cells };
  }

  const cleanLuck = (raw) => ({ spent: amount(raw?.spent), won: amount(raw?.won) });

  function cleanQuests(raw) {
    const ids = QUESTS.QUESTS.map((q) => q.id);
    const numbers = (map) => Object.fromEntries(ids.map((id) => [id, Math.floor(amount(map?.[id]))]).filter(([, n]) => n > 0));
    return { done: knownOnly(raw?.done, QUESTS.QUESTS), progress: numbers(raw?.progress), level: numbers(raw?.level) };
  }

  const cleanDaily = (raw) => ({
    day: /^\d{4}-\d{2}-\d{2}$/.test(raw?.day) ? raw.day : null,
    streak: Math.floor(amount(raw?.streak)),
  });

  const serialize = (game, now) => JSON.stringify({
    savedAt: now, career: game.career, firm: game.firm, ticket: game.ticket, luck: game.luck, quests: game.quests, daily: game.daily, look: game.look,
  });

  const fresh = () => ({
    career: CAREER.createCareer(), firm: null, ticket: null, luck: cleanLuck(), quests: cleanQuests(), daily: cleanDaily(), look: LOOK.defaultLook(), offlineSeconds: 0, earned: 0, corrupted: false,
  });

  function load(text, now) {
    if (!text) return fresh();
    try {
      const raw = JSON.parse(text);
      const offlineSeconds = Math.max(0, (now - amount(raw.savedAt)) / 1000);
      const career = cleanCareer(raw.career);
      const extras = { ticket: cleanTicket(raw.ticket), luck: cleanLuck(raw.luck), quests: cleanQuests(raw.quests), daily: cleanDaily(raw.daily), look: LOOK.cleanLook(raw.look) };
      if (!career.done) {
        const back = CAREER.away(career, offlineSeconds);
        return { ...extras, career: back, firm: null, offlineSeconds, earned: back.cash - career.cash, corrupted: false };
      }
      const saved = cleanFirm(raw.firm || {});
      const produced = ENGINE.advance(saved, offlineSeconds);
      const settled = RISK.advance({ firm: produced, luck: extras.luck }, offlineSeconds).game;
      return {
        ...extras, career, firm: settled.firm, luck: settled.luck,
        offlineSeconds, earned: produced.money - saved.money, corrupted: false,
      };
    } catch (error) {
      console.error('Sauvegarde illisible', error);
      return { ...fresh(), corrupted: true };
    }
  }

  const SAVE = { serialize, load };

  if (isNode) module.exports = SAVE;
  else root.SAVE = SAVE;
})(this);
