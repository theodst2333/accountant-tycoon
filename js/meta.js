// Ce qui s'ajoute au cabinet de base, et les bonus que cela donne.
(function (root) {
  const CONTENT = typeof module !== 'undefined' ? require('./content-firm.js') : root.CONTENT;

  const firmDefaults = () => ({
    clients: [], decor: [], rivals: [], merges: 0, risk: 0, seen: [],
    dilemmaId: null, dilemmaIn: 100, investments: [], hand: null, pending: 0, seasonIn: 240, boostLeft: 0,
  });

  const RIVAL_BONUS = { all: 0.25 };

  function bonuses(state) {
    const owned = [
      ...CONTENT.clients.filter((c) => state.clients?.includes(c.id)).map((c) => c.bonus),
      ...CONTENT.decor.filter((d) => state.decor?.includes(d.id)).map((d) => d.bonus),
      ...CONTENT.rivals.filter((r) => state.rivals?.includes(r.id)).map(() => RIVAL_BONUS),
      ...CONTENT.countries.slice(0, state.merges || 0).map((c) => c.bonus),
    ];
    const total = (kind) => owned.reduce((sum, bonus) => sum + (bonus[kind] || 0), 0);
    return { all: 1 + total('all'), click: 1 + total('click'), offlineHours: total('offline') };
  }

  const META = { firmDefaults, bonuses };

  if (typeof module !== 'undefined') module.exports = META;
  else root.META = META;
})(this);
