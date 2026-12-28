// Onglets « Clients », « Bureau » et « Empire » du cabinet.
(function (root) {
  const { ENGINE, OFFICE, DATA, CONTENT, UI, FX } = root;
  const { el, row, euros } = UI;

  function createCollection(api) {
    const firm = () => api.game().firm;
    const set = (next) => api.update({ firm: next });
    const [clients, office, empire] = [el('div', {}), el('div', {}), el('div', {})];
    const heading = (panel, text) => {
      const node = el('p', { className: 'section-note' }, text);
      panel.append(node);
      return node;
    };

    const shop = (panel, kind) => CONTENT[kind].map((item) => ({
      kind,
      item,
      ...row(panel, () => {
        set(OFFICE.buyItem(firm(), kind, item.id));
        api.emit({ type: 'buy', kind });
        FX.play('buy');
        if (kind !== 'decor') FX.confetti();
      }),
    }));

    const clientNote = heading(clients, '');
    const clientRows = shop(clients, 'clients');

    const upgradeRows = DATA.upgrades.map((upgrade) => ({
      upgrade,
      ...row(office, () => {
        set(ENGINE.buyUpgrade(firm(), upgrade.id));
        FX.play('buy');
      }),
    }));
    heading(office, 'Décoration : visible dans la scène, et utile.');
    const decorRows = shop(office, 'decor');

    heading(empire, 'Concurrents à racheter (+25 % de revenus chacun, jusqu\'à la prochaine fusion).');
    const rivalRows = shop(empire, 'rivals');
    const mergeNote = heading(empire, '');
    const mergeRow = row(empire, () => {
      const country = firm().run >= ENGINE.countryGoal(firm()) ? CONTENT.countries[firm().merges] : null;
      const reward = country ? ` Tu ouvres : ${country.name}.` : '';
      if (!window.confirm(`Fusionner ? Argent, équipe, outils et rachats repartent de zéro. Clients, décoration et pôles restent.${reward}`)) return;
      set(ENGINE.merge(firm()));
      api.persist();
      FX.celebrate();
    });
    heading(empire, 'Pays : un nouveau à chaque fusion.');
    const countryRows = CONTENT.countries.map((country) => ({ country, ...row(empire, () => {}) }));

    const percent = (value) => `+${Math.round(value * 100)} %`;
    function bonusText({ all, click, offline }) {
      return [all && `${percent(all)} de revenus`, click && `${percent(click)} en touchant`, offline && `+${offline} h hors ligne`]
        .filter(Boolean).join(', ');
    }

    function renderShop(state, rows, describe) {
      const reach = Math.max(state.lifetime, state.money);
      rows.forEach(({ kind, item, button, title, text, price }) => {
        const owned = state[kind].includes(item.id);
        button.hidden = !owned && reach < item.cost / 20;
        button.disabled = owned || state.money < item.cost;
        button.classList.toggle('active', owned);
        title.textContent = item.job ? `${item.name}, ${item.job.toLowerCase()}` : item.name;
        text.textContent = describe(item, owned);
        price.textContent = owned ? 'Acquis' : euros(item.cost);
      });
    }

    function renderEmpire(state) {
      const gain = ENGINE.prestigeGain(state);
      mergeNote.textContent = `Bonus de fusion : ${percent(ENGINE.prestigeBonus(state.prestige))}.`;
      mergeRow.title.textContent = 'Fusionner le cabinet';
      mergeRow.text.textContent = gain > 0 ? 'Repartir de zéro, en plus fort.' : `Possible à partir de ${euros(DATA.PRESTIGE_UNIT)} gagnés.`;
      mergeRow.price.textContent = percent(ENGINE.prestigeBonus(state.prestige + gain) - ENGINE.prestigeBonus(state.prestige));
      mergeRow.button.disabled = gain < 1;
      countryRows.forEach(({ country, button, title, text, price }, index) => {
        const open = index < state.merges;
        button.disabled = true;
        button.classList.toggle('active', open);
        title.textContent = open || index === state.merges ? country.name : '???';
        const goal = index === state.merges
          ? `Fusionne après avoir gagné ${euros(ENGINE.countryGoal(state))} (tu en es à ${euros(state.run)}).`
          : 'Ouvre d\'abord le pays précédent.';
        text.textContent = open ? `${bonusText(country.bonus)}. ${country.text}` : goal;
        price.textContent = open ? 'Ouvert' : 'Fermé';
      });
    }

    return {
      panels: [clients, office, empire],
      render(state) {
        clientNote.textContent = `Collection : ${state.clients.length} / ${CONTENT.clients.length} clients. Ils restent après une fusion.`;
        renderShop(state, clientRows, (c, owned) => `${bonusText(c.bonus)}. ${owned ? c.story : 'À signer.'}`);
        renderShop(state, decorRows, (d) => `${bonusText(d.bonus)}. ${d.text}`);
        renderShop(state, rivalRows, (r) => r.text);
        upgradeRows.forEach(({ upgrade, button, title, text, price }) => {
          const owned = state.upgrades.includes(upgrade.id);
          const locked = upgrade.requires && !state.upgrades.includes(upgrade.requires);
          button.hidden = !owned && (locked || Math.max(state.lifetime, state.money) < upgrade.cost / 4);
          button.disabled = owned || state.money < upgrade.cost;
          title.textContent = upgrade.name;
          text.textContent = upgrade.text;
          price.textContent = owned ? 'Obtenu' : euros(upgrade.cost);
        });
        renderEmpire(state);
      },
    };
  }

  root.createCollection = createCollection;
})(this);
