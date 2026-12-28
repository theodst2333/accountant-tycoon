// Placements risqués et casino, avec l'argent du jeu. En moyenne, on y perd.
(function (root) {
  const SHARES = [0.05, 0.2, 0.5];
  const MIN_STAKE = 100;
  const MAX_RUNNING = 3;

  // outcomes : [ce que vaut 1 € misé, probabilité].
  const INVESTMENTS = [
    { id: 'obligations', name: 'Obligations « tranquilles »', seconds: 30, outcomes: [[1.15, 0.7], [0.5, 0.3]] },
    { id: 'immobilier', name: 'La tour du Baron', seconds: 60, outcomes: [[1.8, 0.4], [0.3, 0.55], [0, 0.05]] },
    { id: 'startup', name: 'La licorne de Kévin', seconds: 90, outcomes: [[8, 0.08], [1.2, 0.17], [0, 0.75]] },
    { id: 'crypto', name: 'CompteCoin', seconds: 20, outcomes: [[3, 0.2], [0.6, 0.35], [0.1, 0.45]] },
  ];
  const RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
  const BETS = {
    rouge: { pays: 2, wins: (n) => RED.includes(n) },
    noir: { pays: 2, wins: (n) => n > 0 && !RED.includes(n) },
    zero: { pays: 36, wins: (n) => n === 0 },
  };

  const stakeFor = (firm, share) => Math.max(MIN_STAKE, Math.floor(firm.money * share));

  function stakeOut(game, share) {
    if (!SHARES.includes(share)) throw new Error('Mise inconnue');
    const stake = stakeFor(game.firm, share);
    if (game.firm.money < stake) throw new Error('Pas assez d\'argent');
    return {
      stake,
      game: {
        ...game,
        firm: { ...game.firm, money: game.firm.money - stake },
        luck: { ...game.luck, spent: game.luck.spent + stake },
      },
    };
  }

  const credit = (game, amount) => ({
    ...game,
    firm: { ...game.firm, money: game.firm.money + amount },
    luck: { ...game.luck, won: game.luck.won + amount },
  });

  const withFirm = (game, patch) => ({ ...game, firm: { ...game.firm, ...patch } });

  function pick(outcomes, roll) {
    let total = 0;
    const found = outcomes.find(([, chance]) => { total += chance; return roll < total; });
    return (found || outcomes[outcomes.length - 1])[0];
  }

  function invest(game, id, share, rng) {
    const type = INVESTMENTS.find((i) => i.id === id);
    if (!type) throw new Error('Placement inconnu');
    if (game.firm.investments.some((i) => i.id === id)) throw new Error('Déjà en cours');
    if (game.firm.investments.length >= MAX_RUNNING) throw new Error('Trop de placements en cours');
    const paid = stakeOut(game, share);
    const running = { id, stake: paid.stake, left: type.seconds, factor: pick(type.outcomes, rng()) };
    return withFirm(paid.game, { investments: [...paid.game.firm.investments, running] });
  }

  function advance(game, seconds) {
    const moved = game.firm.investments.map((i) => ({ ...i, left: i.left - seconds }));
    const results = moved.filter((i) => i.left <= 0).map((i) => ({ ...i, payout: Math.round(i.stake * i.factor) }));
    const total = results.reduce((sum, r) => sum + r.payout, 0);
    const next = withFirm(game, { investments: moved.filter((i) => i.left > 0) });
    return { game: results.length ? credit(next, total) : next, results };
  }

  // Le gain attend dans « pending » le temps de l'animation.
  function collect(game) {
    const { pending } = game.firm;
    return pending ? credit(withFirm(game, { pending: 0 }), pending) : game;
  }

  function spin(game, bet, share, rng) {
    const type = BETS[bet];
    if (!type) throw new Error('Pari inconnu');
    const paid = stakeOut(collect(game), share);
    const number = Math.floor(rng() * 37);
    const payout = type.wins(number) ? paid.stake * type.pays : 0;
    return { game: withFirm(paid.game, { pending: payout }), number, payout, stake: paid.stake };
  }

  const drawCard = (rng) => 1 + Math.floor(rng() * 13);

  function handValue(cards) {
    const total = cards.reduce((sum, card) => sum + Math.min(card, 10), 0);
    return cards.includes(1) && total + 10 <= 21 ? total + 10 : total;
  }

  function deal(game, share, rng) {
    if (game.firm.hand) throw new Error('Une partie est déjà en cours');
    const paid = stakeOut(collect(game), share);
    const hand = { stake: paid.stake, player: [drawCard(rng), drawCard(rng)], dealer: [drawCard(rng)] };
    return withFirm(paid.game, { hand });
  }

  function payoutOf(stake, player, dealer) {
    const mine = handValue(player);
    const theirs = handValue(dealer);
    if (mine > 21) return 0;
    const natural = mine === 21 && player.length === 2;
    if (natural && !(theirs === 21 && dealer.length === 2)) return Math.round(stake * 2.5);
    if (theirs > 21 || mine > theirs) return stake * 2;
    return mine === theirs ? stake : 0;
  }

  // La banque tire jusqu'à 17, puis on compte.
  function stand(game, rng) {
    const { hand } = game.firm;
    if (!hand) throw new Error('Aucune partie en cours');
    let dealer = hand.dealer;
    while (handValue(dealer) < 17) dealer = [...dealer, drawCard(rng)];
    const payout = payoutOf(hand.stake, hand.player, dealer);
    return { game: withFirm(game, { hand: null, pending: payout }), player: hand.player, dealer, payout, stake: hand.stake };
  }

  function hit(game, rng) {
    const { hand } = game.firm;
    if (!hand) throw new Error('Aucune partie en cours');
    const player = [...hand.player, drawCard(rng)];
    const next = withFirm(game, { hand: { ...hand, player } });
    if (handValue(player) < 21) return { game: next, player, dealer: hand.dealer, payout: null, stake: hand.stake };
    return stand(next, rng);
  }

  const RISK = {
    SHARES, MAX_RUNNING, INVESTMENTS, RED, stakeFor, invest, advance, collect, spin, deal, hit, stand, handValue,
  };

  if (typeof module !== 'undefined') module.exports = RISK;
  else root.RISK = RISK;
})(this);
