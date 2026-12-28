// Tickets à gratter, avec l'argent du jeu uniquement. En moyenne, on y perd.
(function (root) {
  const ENGINE = typeof module !== 'undefined' ? require('./engine.js') : root.ENGINE;

  // outcomes : [multiplicateur du prix, probabilité]. seconds : prix au cabinet, en secondes de revenus.
  const TICKETS = [
    { id: 'cafe', name: 'Ticket Café', price: 5, seconds: 10, outcomes: [[1, 0.18], [2, 0.1], [5, 0.04], [20, 0.006]] },
    { id: 'banco', name: 'Banco Bilan', price: 25, seconds: 60, outcomes: [[1, 0.14], [2, 0.1], [6, 0.04], [50, 0.003]] },
    { id: 'jackpot', name: 'Jackpot Fiscal', price: 100, seconds: 300, outcomes: [[2, 0.12], [10, 0.03], [200, 0.001]] },
  ];
  const SYMBOLS = ['💰', '🧾', '🧮', '☕', '📎', '📊', '🍀'];
  const CELLS = 6;
  const MATCH = 3;

  const findTicket = (id) => TICKETS.find((t) => t.id === id);

  function priceOf(game, ticket) {
    if (!game.firm) return ticket.price;
    return Math.max(ticket.price, Math.round(ENGINE.incomePerSecond(game.firm) * ticket.seconds));
  }

  function pickFactor(outcomes, roll) {
    let total = 0;
    for (const [factor, chance] of outcomes) {
      total += chance;
      if (roll < total) return factor;
    }
    return 0;
  }

  function shuffle(list, rng) {
    return list.reduce((acc, item) => {
      const at = Math.floor(rng() * (acc.length + 1));
      return [...acc.slice(0, at), item, ...acc.slice(at)];
    }, []);
  }

  // Gagnant : un symbole en trois exemplaires. Perdant : jamais plus de deux identiques.
  function makeCells(factor, rng) {
    const [winner, ...others] = shuffle(SYMBOLS, rng);
    const pairs = others.flatMap((symbol) => [symbol, symbol]);
    const fixed = factor ? Array(MATCH).fill(winner) : [];
    const filler = shuffle(factor ? pairs : [winner, winner, ...pairs], rng);
    return shuffle([...fixed, ...filler.slice(0, CELLS - fixed.length)], rng);
  }

  function draw(ticket, price, rng) {
    const factor = pickFactor(ticket.outcomes, rng());
    return { id: ticket.id, price, factor, prize: price * factor, cells: makeCells(factor, rng) };
  }

  const wallet = (game) => (game.firm ? game.firm.money : game.career.cash);

  function withWallet(game, amount) {
    if (game.firm) return { ...game, firm: { ...game.firm, money: amount } };
    return { ...game, career: { ...game.career, cash: amount } };
  }

  function buy(game, ticketId, rng) {
    const ticket = findTicket(ticketId);
    if (!ticket) throw new Error('Ticket inconnu');
    if (game.ticket) throw new Error('Un ticket attend d\'être gratté');
    const price = priceOf(game, ticket);
    if (wallet(game) < price) throw new Error('Pas assez d\'argent');
    return {
      ...withWallet(game, wallet(game) - price),
      ticket: draw(ticket, price, rng),
      luck: { ...game.luck, spent: game.luck.spent + price },
    };
  }

  function claim(game) {
    if (!game.ticket) throw new Error('Aucun ticket à encaisser');
    const { prize } = game.ticket;
    return {
      ...withWallet(game, wallet(game) + prize),
      ticket: null,
      luck: { ...game.luck, won: game.luck.won + prize },
    };
  }

  const LOTTERY = { TICKETS, SYMBOLS, CELLS, priceOf, wallet, draw, buy, claim };

  if (typeof module !== 'undefined') module.exports = LOTTERY;
  else root.LOTTERY = LOTTERY;
})(this);
