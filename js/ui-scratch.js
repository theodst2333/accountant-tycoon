// Onglet « Grattage » et ticket à gratter au doigt ou à la souris.
(function (root) {
  const { LOTTERY, UI, FX } = root;
  const { el, row, euros } = UI;
  const BRUSH = 22;
  const COLS = 12;
  const ROWS = 8;
  const REVEAL_SHARE = 0.6;

  function createScratchUI(api) {
    const panel = el('div', {});
    const note = el('p', { className: 'section-note' });
    panel.append(note);
    const pending = row(panel, () => open());
    const ticketRows = LOTTERY.TICKETS.map((ticket) => ({
      ticket,
      ...row(panel, () => {
        api.update(LOTTERY.buy(api.game(), ticket.id, Math.random));
        api.persist();
        FX.play('buy');
        open();
      }),
    }));

    const overlay = el('div', { className: 'scratch', hidden: true });
    document.querySelector('.app').append(overlay);

    function close() {
      overlay.hidden = true;
      overlay.replaceChildren();
    }

    function prepare(canvas) {
      const { width, height } = canvas.getBoundingClientRect();
      const ratio = root.devicePixelRatio || 1;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      const ctx = canvas.getContext('2d');
      ctx.scale(ratio, ratio);
      ctx.fillStyle = '#b8bcc8';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#6d7286';
      ctx.font = '900 22px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('GRATTE ICI', width / 2, height / 2 + 8);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round';
      ctx.lineWidth = BRUSH * 2;
      return { ctx, width, height };
    }

    // Gratte du point précédent au point courant, et note les zones découvertes.
    function scratcher(canvas, onEnough) {
      const { ctx, width, height } = prepare(canvas);
      const seen = new Set();
      let last = null;

      function mark({ x, y }) {
        for (let col = 0; col < COLS; col += 1) {
          for (let line = 0; line < ROWS; line += 1) {
            const dx = ((col + 0.5) * width) / COLS - x;
            const dy = ((line + 0.5) * height) / ROWS - y;
            if (dx * dx + dy * dy <= BRUSH * BRUSH) seen.add(col * ROWS + line);
          }
        }
      }

      function stroke(event) {
        const box = canvas.getBoundingClientRect();
        const point = { x: event.clientX - box.left, y: event.clientY - box.top };
        const from = last || point;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(point.x + 0.1, point.y);
        ctx.stroke();
        FX.scratch();
        const steps = Math.ceil(Math.hypot(point.x - from.x, point.y - from.y) / BRUSH) || 1;
        for (let i = 1; i <= steps; i += 1) {
          mark({ x: from.x + ((point.x - from.x) * i) / steps, y: from.y + ((point.y - from.y) * i) / steps });
        }
        last = point;
        if (seen.size >= COLS * ROWS * REVEAL_SHARE) onEnough();
      }

      canvas.addEventListener('pointerdown', (event) => {
        canvas.setPointerCapture(event.pointerId);
        last = null;
        stroke(event);
      });
      canvas.addEventListener('pointermove', (event) => {
        if (canvas.hasPointerCapture(event.pointerId)) stroke(event);
      });
    }

    function open() {
      const { ticket } = api.game();
      if (!ticket) return;
      const type = LOTTERY.TICKETS.find((t) => t.id === ticket.id);
      const canvas = el('canvas', {});
      canvas.setAttribute('aria-label', 'Surface à gratter');
      const result = el('p', { className: 'result' });
      result.setAttribute('role', 'status');
      let revealed = false;

      const reveal = () => {
        if (revealed) return;
        revealed = true;
        canvas.hidden = true;
        api.update(LOTTERY.claim(api.game()));
        api.persist();
        result.textContent = ticket.prize > 0 ? `Gagné : +${euros(ticket.prize)}` : 'Perdu. La maison te remercie.';
        result.classList.toggle('won', ticket.prize > 0);
        all.hidden = true;
        api.emit({ type: 'scratch' });
        FX.play(ticket.prize > 0 ? 'win' : 'lose');
        if (ticket.prize > ticket.price) FX.confetti();
      };
      const all = el('button', { type: 'button', className: 'row', onclick: reveal }, 'Tout gratter');
      const shut = el('button', { type: 'button', className: 'row', onclick: close }, 'Fermer');

      overlay.replaceChildren(el('div', { className: 'ticket' },
        el('strong', {}, `${type.name} · ${euros(ticket.price)}`),
        el('small', {}, 'Trois symboles identiques et tu gagnes.'),
        el('div', { className: 'zone' },
          el('div', { className: 'cells' }, ...ticket.cells.map((symbol) => el('span', {}, symbol))),
          canvas),
        result, all, shut));
      overlay.hidden = false;
      scratcher(canvas, reveal);
    }

    return {
      panel,
      render(game) {
        const { spent, won } = game.luck;
        const balance = won - spent;
        note.textContent = `Argent du jeu uniquement. En moyenne, on y perd. Ton bilan : ${balance >= 0 ? '+' : '−'}${euros(Math.abs(balance))}.`;
        pending.button.hidden = !game.ticket;
        pending.title.textContent = 'Un ticket t\'attend';
        pending.price.textContent = 'Gratter';
        ticketRows.forEach(({ ticket, button, title, text, price }) => {
          const cost = LOTTERY.priceOf(game, ticket);
          const best = Math.max(...ticket.outcomes.map(([factor]) => factor));
          title.textContent = ticket.name;
          text.textContent = `Jusqu'à ${euros(cost * best)}`;
          price.textContent = euros(cost);
          button.disabled = Boolean(game.ticket) || LOTTERY.wallet(game) < cost;
        });
      },
    };
  }

  root.createScratchUI = createScratchUI;
})(this);
