// Interface de la seconde partie : le cabinet qui grandit sans fin.
(function (root) {
  const { ENGINE, OFFICE, DATA, UI, FX } = root;
  const { el, row, bar, euros } = UI;
  const CLIENT_DELAY = [60, 120];
  const CLIENT_STAY = 15;
  const VISIBLE_STAFF = 6;
  const TOWER_IDS = ['agence', 'regional', 'national'];
  const TIER_FLOORS = [0, 1e4, 5e6, 2e10];

  const between = ([min, max]) => min + Math.random() * (max - min);

  function createFirmUI(api) {
    const firm = () => api.game().firm;
    const set = (next) => api.update({ firm: next });
    const team = el('div', {});
    const collection = root.createCollection(api);
    const generatorRows = DATA.generators.map((generator) => ({
      generator,
      ...row(team, () => {
        set(ENGINE.hire(firm(), generator.id));
        api.emit({ type: 'hire', boosted: firm().boostLeft > 0 });
        FX.play('buy');
      }),
    }));

    const career = bar();
    let clientIn = between(CLIENT_DELAY);
    let clientLeft = 0;
    let shown = null;

    function renderHud(state) {
      const rank = ENGINE.rank(state);
      UI.byId('stage-title').textContent = rank.title;
      UI.byId('money').textContent = euros(state.money);
      const boost = state.boostLeft > 0 ? `🔥 Revenus ×2 (${Math.ceil(state.boostLeft)} s) · ` : '';
      UI.byId('subline').textContent = `${boost}${euros(ENGINE.incomePerSecond(state))} par seconde`;
      career.label.textContent = `Prochain palier : ${euros(rank.next)} gagnés`;
      career.progress.value = (state.lifetime - rank.floor) / (rank.next - rank.floor);
      UI.byId('goal').hidden = true;
    }

    function renderTeam(state) {
      generatorRows.forEach(({ generator, button, title, text, price }) => {
        const count = state.owned[generator.id] || 0;
        const cost = ENGINE.cost(state, generator.id);
        button.hidden = count === 0 && Math.max(state.lifetime, state.money) < generator.cost / 2;
        button.disabled = state.money < cost;
        title.textContent = `${generator.name} × ${count}`;
        const earns = count > 0 ? `${euros(ENGINE.generatorIncome(state, generator.id))}/s · ` : '';
        const toDouble = DATA.MILESTONE_EVERY - (count % DATA.MILESTONE_EVERY);
        text.textContent = `${earns}double dans ${toDouble}. ${generator.text}`;
        price.textContent = euros(cost);
      });
    }

    function popup(title, message, buttons) {
      UI.byId('popup').replaceChildren(el('div', { className: 'event' },
        el('strong', {}, title), el('p', {}, message), ...buttons));
    }

    const clearPopup = () => UI.byId('popup').replaceChildren();

    function dismissClient() {
      clientLeft = 0;
      clientIn = between(CLIENT_DELAY);
      clearPopup();
    }

    function showClient() {
      const client = DATA.clients[Math.floor(Math.random() * DATA.clients.length)];
      clientLeft = CLIENT_STAY;
      const button = el('button', { type: 'button' }, `Encaisser ${euros(ENGINE.clientReward(firm()))}`);
      button.addEventListener('click', () => {
        const reward = ENGINE.clientReward(firm());
        dismissClient();
        set(ENGINE.claimClient(firm()));
        api.emit({ type: 'client' });
        FX.play('cash');
        UI.float(`+${euros(reward)}`);
      });
      popup(`Urgent : ${client.name}`, `${client.name} ${client.text}`, [button]);
    }

    function answer(index) {
      const dilemma = OFFICE.dilemmaOf(firm());
      const { outcome, risk } = dilemma.choices[index];
      set(OFFICE.choose(firm(), index));
      if (dilemma.id !== 'audit') api.emit({ type: 'dilemma', honest: !risk });
      api.persist();
      clearPopup();
      UI.toast(outcome);
      FX.play('tap');
    }

    function renderDilemma(state) {
      if (state.dilemmaId === shown) return;
      shown = state.dilemmaId;
      const dilemma = OFFICE.dilemmaOf(state);
      if (!dilemma) return;
      clientLeft = 0;
      const buttons = dilemma.choices.map((choice, i) => {
        const money = choice.seconds ? ` (${choice.seconds > 0 ? '+' : '−'}${euros(Math.abs(OFFICE.amountFor(state, choice.seconds)))})` : '';
        const rush = choice.rush ? ` (revenus ×2, ${choice.rush} s)` : '';
        return el('button', { type: 'button', onclick: () => answer(i) }, `${choice.label}${money}${rush}`);
      });
      popup(dilemma.title, dilemma.text, buttons);
    }

    return {
      tabs: ['Équipe', 'Clients', 'Bureau', 'Empire'],
      panels: [team, ...collection.panels],
      enter() {
        shown = null;
        UI.byId('bars').replaceChildren(career.node);
        career.node.style.gridColumn = '1 / -1';
        dismissClient();
      },
      render({ firm: state }) {
        renderHud(state);
        renderTeam(state);
        collection.render(state);
        renderDilemma(state);
      },
      view({ firm: state }) {
        const staff = DATA.generators.slice(0, VISIBLE_STAFF)
          .flatMap((g, level) => Array(Math.min(state.owned[g.id] || 0, 25)).fill(level))
          .reverse()
          .slice(0, 25);
        const towers = TOWER_IDS.reduce((sum, id) => sum + (state.owned[id] || 0), 0);
        const tier = TIER_FLOORS.filter((floor) => state.lifetime >= floor).length - 1;
        return {
          mode: 'firm', staff, tier, decor: state.decor, towers: Math.min(towers, 8), world: Boolean(state.owned.mondial),
        };
      },
      tick(seconds) {
        if (firm().dilemmaId) return;
        if (clientLeft > 0) {
          clientLeft -= seconds;
          if (clientLeft <= 0) dismissClient();
          return;
        }
        clientIn -= seconds;
        if (clientIn <= 0) showClient();
      },
      tap(x, y) {
        UI.float(`+${euros(ENGINE.clickValue(firm()))}`, x, y);
        set(ENGINE.click(firm()));
        api.emit({ type: 'click' });
        FX.play('tap');
      },
    };
  }

  root.createFirmUI = createFirmUI;
})(this);
