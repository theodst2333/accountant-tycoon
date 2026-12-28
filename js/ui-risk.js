// Onglet « Risque » du cabinet : placements avec cours en direct, roulette et blackjack.
(function (root) {
  const { RISK, UI, FX } = root;
  const { el, row, euros } = UI;
  const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  const SECTOR = 360 / WHEEL.length;
  const SPIN_MS = 3200;
  const POINTS = 40;
  const QUOTE_EVERY_MS = 250;
  const FACES = { 1: 'A', 11: 'V', 12: 'D', 13: 'R' };

  const colorOf = (n) => {
    if (n === 0) return '#1d8f5f';
    return RISK.RED.includes(n) ? '#c0392b' : '#1b1b1f';
  };

  function createRiskUI(api) {
    const panel = el('div', {});
    const note = el('p', { className: 'section-note' });
    let share = RISK.SHARES[0];
    const stakes = RISK.SHARES.map((value) => el('button', {
      type: 'button', onclick: () => { share = value; api.update({}); },
    }, `${value * 100} %`));
    panel.append(note, el('div', { className: 'stakes' }, ...stakes));

    const investRows = RISK.INVESTMENTS.map((type) => {
      const entry = row(panel, () => {
        api.update(RISK.invest(api.game(), type.id, share, Math.random));
        api.emit({ type: 'invest' });
        api.persist();
        FX.play('buy');
      });
      const chart = el('canvas', { className: 'chart', width: 200, height: 36, hidden: true });
      entry.button.querySelector('.label').append(chart);
      return { type, chart, history: [], quotedAt: 0, ...entry };
    });

    const overlay = el('div', { className: 'scratch', hidden: true });
    document.querySelector('.app').append(overlay);
    const close = () => { overlay.hidden = true; overlay.replaceChildren(); };
    const openTable = (...children) => {
      overlay.replaceChildren(el('div', { className: 'ticket casino' }, ...children,
        el('button', { type: 'button', className: 'row', onclick: close }, 'Quitter la table')));
      overlay.hidden = false;
    };

    function settle(output, payout, stake) {
      api.update(RISK.collect(api.game()));
      api.persist();
      const net = payout - stake;
      output.textContent = net === 0 ? 'Égalité : tu récupères ta mise.' : net > 0 ? `Gagné : +${euros(net)}` : `Perdu : −${euros(-net)}`;
      output.classList.toggle('won', net > 0);
      FX.play(net > 0 ? 'win' : 'lose');
      if (net > 0) FX.confetti();
    }

    function openRoulette() {
      const wheel = el('div', { className: 'wheel' });
      const stops = WHEEL.map((n, i) => `${colorOf(n)} ${i * SECTOR}deg ${(i + 1) * SECTOR}deg`);
      wheel.style.background = `conic-gradient(${stops.join(',')})`;
      const ball = el('p', { className: 'number' }, '?');
      const result = el('p', { className: 'result' });
      result.setAttribute('role', 'status');
      let turns = 0;
      const bets = [['rouge', 'Rouge ×2'], ['noir', 'Noir ×2'], ['zero', 'Zéro ×36']].map(([bet, label]) => el('button', {
        type: 'button',
        className: `bet ${bet}`,
        onclick: () => {
          const played = RISK.spin(api.game(), bet, share, Math.random);
          api.update(played.game);
          api.emit({ type: 'casino' });
          api.persist();
          bets.forEach((button) => Object.assign(button, { disabled: true }));
          result.textContent = 'Rien ne va plus…';
          turns += 6;
          wheel.style.transform = `rotate(${turns * 360 - (WHEEL.indexOf(played.number) + 0.5) * SECTOR}deg)`;
          FX.play('tap');
          setTimeout(() => {
            ball.textContent = played.number;
            ball.style.background = colorOf(played.number);
            settle(result, played.payout, played.stake);
            bets.forEach((button) => Object.assign(button, { disabled: api.game().firm.money < RISK.stakeFor(api.game().firm, share) }));
          }, SPIN_MS);
        },
      }, label));
      openTable(el('strong', {}, `Roulette · mise ${euros(RISK.stakeFor(api.game().firm, share))}`),
        el('div', { className: 'wheel-box' }, el('span', { className: 'marker' }, '▼'), wheel, ball),
        el('div', { className: 'bets' }, ...bets), result);
    }

    function openBlackjack() {
      const dealer = el('div', { className: 'hand' });
      const player = el('div', { className: 'hand' });
      const score = el('p', {});
      const result = el('p', { className: 'result' });
      result.setAttribute('role', 'status');
      const actions = el('div', { className: 'bets' });
      const button = (label, onclick) => el('button', { type: 'button', className: 'bet', onclick }, label);
      const cards = (list) => list.map((c) => el('span', { className: 'card' }, FACES[c] || String(c)));

      function show(playerCards, dealerCards) {
        player.replaceChildren(...cards(playerCards));
        dealer.replaceChildren(...cards(dealerCards));
        score.textContent = `Toi : ${RISK.handValue(playerCards)} · Banque : ${RISK.handValue(dealerCards)}`;
      }

      function resolve(played) {
        api.update(played.game);
        api.persist();
        show(played.player, played.dealer);
        FX.play('tap');
        if (played.payout === null) return;
        settle(result, played.payout, played.stake);
        offerDeal();
      }

      function offerPlay() {
        actions.replaceChildren(
          button('Tirer', () => resolve(RISK.hit(api.game(), Math.random))),
          button('Rester', () => resolve(RISK.stand(api.game(), Math.random))),
        );
      }

      function offerDeal() {
        const next = button('Distribuer', () => {
          api.update(RISK.deal(api.game(), share, Math.random));
          api.emit({ type: 'casino' });
          api.persist();
          result.textContent = '';
          const { hand } = api.game().firm;
          show(hand.player, hand.dealer);
          offerPlay();
          FX.play('buy');
        });
        next.disabled = api.game().firm.money < RISK.stakeFor(api.game().firm, share);
        actions.replaceChildren(next);
      }

      openTable(el('strong', {}, 'Blackjack'), el('small', {}, 'La banque tire jusqu\'à 17.'), dealer, player, score, actions, result);
      const { hand } = api.game().firm;
      if (hand) {
        show(hand.player, hand.dealer);
        offerPlay();
      } else offerDeal();
    }

    const casinoNote = el('p', { className: 'section-note' }, 'Casino du Canton. La maison a toujours un léger avantage.');
    panel.append(casinoNote);
    const roulette = row(panel, openRoulette);
    const blackjack = row(panel, openBlackjack);

    // Cours fictif qui tremble et se rapproche de l'issue déjà tirée, sans la trahir trop tôt.
    function drawQuote(entry, running) {
      const now = Date.now();
      const done = 1 - running.left / entry.type.seconds;
      if (now - entry.quotedAt >= QUOTE_EVERY_MS) {
        const quote = Math.max(0, 1 + (running.factor - 1) * done ** 4 + (Math.random() - 0.5) * 0.7);
        entry.history = [...entry.history, quote].slice(-POINTS);
        entry.quotedAt = now;
      }
      const ctx = entry.chart.getContext('2d');
      const top = Math.max(2, ...entry.history);
      const y = (value) => 34 - (value / top) * 32;
      ctx.clearRect(0, 0, 200, 36);
      ctx.beginPath();
      entry.history.forEach((value, i) => ctx.lineTo((i / (POINTS - 1)) * 200, y(value)));
      ctx.strokeStyle = entry.history[entry.history.length - 1] >= 1 ? '#167a50' : '#c0392b';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    return {
      label: 'Risque',
      panel,
      render(game) {
        if (!game.firm) return;
        const { firm, luck } = game;
        const balance = luck.won - luck.spent;
        note.textContent = `Mise : part de ta trésorerie. En moyenne, on perd. Ton bilan : ${balance >= 0 ? '+' : '−'}${euros(Math.abs(balance))}.`;
        stakes.forEach((node, i) => node.setAttribute('aria-pressed', RISK.SHARES[i] === share));
        const stake = RISK.stakeFor(firm, share);
        const broke = firm.money < stake;
        investRows.forEach((entry) => {
          const { type, button, title, text, price, progress, chart } = entry;
          const running = firm.investments.find((i) => i.id === type.id);
          const best = Math.max(...type.outcomes.map(([factor]) => factor));
          button.disabled = Boolean(running) || broke || firm.investments.length >= RISK.MAX_RUNNING;
          button.classList.toggle('active', Boolean(running));
          title.textContent = type.name;
          text.textContent = running
            ? `${euros(running.stake)} engagés · ${Math.ceil(running.left)} s`
            : `${type.seconds} s · jusqu'à ×${best.toLocaleString('fr-FR')}`;
          price.textContent = running ? 'En cours' : euros(stake);
          progress.hidden = !running;
          chart.hidden = !running;
          if (!running) { entry.history = []; return; }
          progress.value = 1 - running.left / type.seconds;
          drawQuote(entry, running);
        });
        roulette.title.textContent = 'Roulette';
        roulette.text.textContent = 'Rouge, noir ou zéro';
        roulette.price.textContent = 'Jouer';
        roulette.button.disabled = broke;
        blackjack.title.textContent = 'Blackjack';
        blackjack.text.textContent = firm.hand ? 'Ta partie t\'attend' : 'Approche 21 sans dépasser';
        blackjack.price.textContent = 'Jouer';
        blackjack.button.disabled = broke && !firm.hand;
      },
    };
  }

  root.createRiskUI = createRiskUI;
})(this);
