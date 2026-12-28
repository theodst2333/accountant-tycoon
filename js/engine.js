(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data.js') : root.DATA;
  const META = typeof module !== 'undefined' ? require('./meta.js') : root.META;

  const createGame = (capital = 0) => ({
    money: capital, run: 0, lifetime: 0, owned: {}, upgrades: [], prestige: 0, ...META.firmDefaults(),
  });

  const findGenerator = (id) => {
    const generator = DATA.generators.find((g) => g.id === id);
    if (!generator) throw new Error(`Inconnu : ${id}`);
    return generator;
  };

  const ownedCount = (state, id) => state.owned[id] || 0;

  const multiplier = (state, kind) => DATA.upgrades
    .filter((u) => u[kind] && state.upgrades.includes(u.id))
    .reduce((product, u) => product * u[kind], 1);

  // +5 % par point jusqu'à +100 %, puis +50 % à chaque doublement : la fusion reste utile sans s'emballer.
  function prestigeBonus(points) {
    const linear = 1 / DATA.PRESTIGE_BONUS;
    if (points <= linear) return points * DATA.PRESTIGE_BONUS;
    return 1 + Math.log2(points / linear) / 2;
  }

  // Ce qu'il faut avoir gagné depuis la dernière fusion pour ouvrir le pays suivant.
  const countryGoal = (state) => DATA.PRESTIGE_UNIT * DATA.COUNTRY_GROWTH ** (state.merges || 0);

  const globalMultiplier = (state) => multiplier(state, 'all') * (1 + prestigeBonus(state.prestige))
    * META.bonuses(state).all * (state.boostLeft > 0 ? 2 : 1);

  function generatorIncome(state, id) {
    const count = ownedCount(state, id);
    const milestones = Math.floor(count / DATA.MILESTONE_EVERY);
    return count * findGenerator(id).rate * DATA.MILESTONE_FACTOR ** milestones * globalMultiplier(state);
  }

  const incomePerSecond = (state) => DATA.generators.reduce((sum, g) => sum + generatorIncome(state, g.id), 0);

  const clickValue = (state) => multiplier(state, 'click') * META.bonuses(state).click * globalMultiplier(state)
    + incomePerSecond(state) * DATA.CLICK_INCOME_SHARE;

  const earn = (state, amount) => ({
    ...state,
    money: state.money + amount,
    run: state.run + amount,
    lifetime: state.lifetime + amount,
  });

  const click = (state) => earn(state, clickValue(state));

  function advance(state, seconds) {
    const cap = DATA.OFFLINE_CAP_SECONDS + META.bonuses(state).offlineHours * 3600;
    const elapsed = Math.min(Math.max(0, seconds), cap);
    return earn(state, incomePerSecond(state) * elapsed);
  }

  const cost = (state, id) => Math.ceil(findGenerator(id).cost * DATA.COST_GROWTH ** ownedCount(state, id));

  function spend(state, price) {
    if (state.money < price) throw new Error('Pas assez d\'argent');
    return { ...state, money: state.money - price };
  }

  function hire(state, id) {
    const paid = spend(state, cost(state, id));
    return { ...paid, owned: { ...state.owned, [id]: ownedCount(state, id) + 1 } };
  }

  function buyUpgrade(state, id) {
    const upgrade = DATA.upgrades.find((u) => u.id === id);
    if (!upgrade) throw new Error(`Inconnu : ${id}`);
    if (state.upgrades.includes(id)) throw new Error('Vous avez déjà cette amélioration');
    if (upgrade.requires && !state.upgrades.includes(upgrade.requires)) {
      throw new Error('Il manque le pôle précédent');
    }
    return { ...spend(state, upgrade.cost), upgrades: [...state.upgrades, id] };
  }

  function rank(state) {
    const [top, topTitle] = DATA.ranks[DATA.ranks.length - 1];
    if (state.lifetime >= top) {
      const beyond = Math.max(0, Math.floor(Math.log10(state.lifetime / top) + 1e-9));
      const title = beyond > 0 ? `${topTitle}, niveau ${beyond + 1}` : topTitle;
      return { title, floor: top * 10 ** beyond, next: top * 10 ** (beyond + 1) };
    }
    const index = DATA.ranks.findIndex(([threshold]) => threshold > state.lifetime) - 1;
    const [floor, title] = DATA.ranks[index];
    return { title, floor, next: DATA.ranks[index + 1][0] };
  }

  const prestigeGain = (state) => Math.floor(Math.sqrt(state.run / DATA.PRESTIGE_UNIT));

  function merge(state) {
    const gain = prestigeGain(state);
    if (gain < 1) throw new Error('Cabinet encore trop petit pour une fusion');
    const diplomas = state.upgrades.filter((id) => DATA.upgrades.some((u) => u.id === id && u.keep));
    return {
      ...createGame(), lifetime: state.lifetime, upgrades: diplomas, prestige: state.prestige + gain,
      clients: state.clients || [], decor: state.decor || [], merges: (state.merges || 0) + (state.run >= countryGoal(state) ? 1 : 0),
    };
  }

  const clientReward = (state) => Math.max(
    DATA.CLIENT_CLICKS * clickValue(state),
    DATA.CLIENT_SECONDS * incomePerSecond(state),
  );

  const claimClient = (state) => earn(state, clientReward(state));

  const ENGINE = {
    createGame, generatorIncome, incomePerSecond, clickValue, click, advance, cost, hire,
    buyUpgrade, rank, prestigeGain, prestigeBonus, countryGoal, merge, clientReward, claimClient,
  };

  if (typeof module !== 'undefined') module.exports = ENGINE;
  else root.ENGINE = ENGINE;
})(this);
