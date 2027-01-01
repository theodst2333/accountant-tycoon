// Démarrage, boucle de jeu, sauvegarde et onglets.
(function (root) {
  const { ENGINE, CAREER, SAVE, SCENE, UI, FX, QUESTS, OFFICE, RISK, LOTTERY } = root;
  const KEY = 'accountant-tycoon-save-v3';
  const TICK_MS = 100;
  const SAVE_MS = 5000;
  const AWAY_SECONDS = 5;

  function readSave() {
    try {
      return localStorage.getItem(KEY);
    } catch (error) {
      console.error('Stockage indisponible', error);
      return null;
    }
  }

  const loaded = SAVE.load(readSave(), Date.now());
  let game = { career: loaded.career, firm: loaded.firm, ticket: loaded.ticket, luck: loaded.luck, quests: loaded.quests, daily: loaded.daily, look: loaded.look };
  let lastSeen = Date.now();
  let resetting = false;
  let mode = null;
  let tab = 0;
  let rankFloor = null;

  const canvas = UI.byId('scene');
  const scene = SCENE.createScene(canvas);
  if (!scene) {
    canvas.replaceWith(UI.el('p', { className: 'no3d' },
      'La 3D n\'a pas pu se charger (connexion internet ou navigateur). Le jeu reste jouable.'));
  }

  const api = {
    game: () => game,
    update(patch) {
      game = { ...game, ...patch };
      render();
    },
    persist: () => persist(),
    emit(event) {
      game = { ...game, quests: QUESTS.record(game, event) };
      render();
    },
    graduated(career) {
      const firm = career.done ? ENGINE.createGame(career.cash + career.savings) : null;
      game = { ...game, career, firm };
      enter();
      persist();
      FX.celebrate();
    },
  };

  const modes = { career: root.createCareerUI(api), firm: root.createFirmUI(api) };
  const scratch = root.createScratchUI(api);
  const goals = root.createQuestUI(api);
  const risk = root.createRiskUI(api);
  const guide = root.createGuideUI();
  root.createLookUI(api);
  const tutorial = root.createTutorialUI({ game: () => game, showFirstTab: () => selectTab(0) });

  function persist() {
    if (resetting) return;
    try {
      localStorage.setItem(KEY, SAVE.serialize(game, lastSeen));
    } catch (error) {
      console.error('Sauvegarde impossible', error);
      UI.toast('Impossible de sauvegarder dans ce navigateur.');
    }
  }

  // Tickets à gratter pour les études, placements et casino pour le patron.
  const games = () => (game.firm ? risk : scratch);
  const panels = () => [...mode.panels, goals.panel, games().panel];

  function selectTab(index) {
    tab = index;
    [...UI.byId('tabs').children].forEach((button, i) => button.setAttribute('aria-selected', i === tab));
    UI.byId('sheet').replaceChildren(panels()[tab]);
  }

  function enter() {
    // Un ticket resté en attente est encaissé à l'ouverture du cabinet.
    if (game.firm && game.ticket) game = LOTTERY.claim(game);
    mode = game.firm ? modes.firm : modes.career;
    UI.byId('tabs').replaceChildren(...[...mode.tabs, 'Objectifs', game.firm ? 'Risque' : 'Grattage'].map((label, i) => UI.el('button',
      { type: 'button', role: 'tab', onclick: () => selectTab(i) }, label)));
    mode.enter();
    selectTab(0);
    render();
  }

  function render() {
    mode.render(game);
    games().render(game);
    const ready = goals.render(game);
    const goalTab = UI.byId('tabs').children[mode.tabs.length];
    if (goalTab) goalTab.textContent = ready ? `Objectifs (${ready})` : 'Objectifs';
    scene?.show({ ...mode.view(game), look: game.look });
    tutorial.render(game);
    guide.render(game, tutorial.active(game));
  }

  function advanceCareer(seconds) {
    const before = game.career;
    // Après une longue absence, on ne rejoue pas les loyers un par un.
    const career = seconds > AWAY_SECONDS
      ? CAREER.away(before, seconds)
      : CAREER.tick(before, seconds, Math.random);
    const calm = tutorial.active(game) ? { rentTimer: before.rentTimer, eventTimer: before.eventTimer } : {};
    game = { ...game, career: { ...career, ...calm } };
    const earned = career.cash + career.savings - before.cash - before.savings;
    if (before.task && !career.task) {
      const pay = CAREER.payOf(before, before.task.id);
      game = { ...game, quests: QUESTS.record({ ...game, career: before }, { type: 'task', id: before.task.id, pay }) };
      if (pay > 0) {
        UI.float(`+${UI.euros(pay)}`);
        FX.play('cash');
      }
    }
    if (career.message && career.message !== before.message) UI.toast(career.message);
    else if (career.rentTimer > before.rentTimer && career.message) UI.toast(career.message);
  }

  function celebrateRank() {
    if (!game.firm) return;
    const { floor, title } = ENGINE.rank(game.firm);
    if (rankFloor !== null && floor > rankFloor) {
      UI.toast(`Nouveau palier : ${title}`);
      FX.celebrate();
    }
    rankFloor = floor;
  }

  // Absence : ni bonus temporaire ni dilemme ne courent pendant qu'on n'est pas là.
  function advanceFirm(seconds) {
    const away = seconds > AWAY_SECONDS;
    const before = away ? { ...game.firm, boostLeft: 0 } : game.firm;
    const earned = ENGINE.advance(before, seconds);
    const quiet = away || tutorial.active(game);
    game = { ...game, firm: quiet ? earned : OFFICE.tick(earned, seconds, Math.random) };
    if (!away && game.firm.seasonIn > before.seasonIn) UI.toast('Période fiscale : revenus doublés !');
    settleInvestments(seconds);
  }

  function settleInvestments(seconds) {
    if (!game.firm.investments.length) return;
    const { game: next, results } = RISK.advance(game, seconds);
    game = next;
    results.forEach((result) => {
      const { name } = RISK.INVESTMENTS.find((i) => i.id === result.id);
      const net = result.payout - result.stake;
      UI.toast(`${name} : ${net >= 0 ? '+' : '−'}${UI.euros(Math.abs(net))}`);
      FX.play(net >= 0 ? 'win' : 'lose');
    });
    if (results.length) persist();
  }

  function renderGift() {
    UI.byId('gift').hidden = !OFFICE.dailyReward(game, today());
  }

  const today = () => new Date().toLocaleDateString('sv-SE');

  function tick() {
    const now = Date.now();
    const seconds = Math.max(0, (now - lastSeen) / 1000);
    lastSeen = now;
    if (game.firm) advanceFirm(seconds);
    else advanceCareer(seconds);
    if (!tutorial.active(game)) mode.tick?.(Math.min(seconds, AWAY_SECONDS));
    celebrateRank();
    renderGift();
    render();
  }

  UI.byId('stage').addEventListener('pointerdown', (event) => {
    if (event.target.closest('button, .event, .coach')) return;
    const area = UI.byId('stage').getBoundingClientRect();
    mode.tap(event.clientX - area.left, event.clientY - area.top);
  });

  UI.byId('gift').addEventListener('click', () => {
    const reward = OFFICE.dailyReward(game, today());
    if (!reward) return;
    api.update(OFFICE.claimDaily(game, today()));
    persist();
    renderGift();
    UI.toast(`Cadeau du jour ${reward.streak} : +${UI.euros(reward.amount)}`);
    FX.celebrate();
  });
  renderGift();

  const sound = UI.byId('sound');
  const showSound = () => {
    sound.textContent = FX.isMuted() ? '🔇' : '🔊';
    sound.setAttribute('aria-label', FX.isMuted() ? 'Activer le son' : 'Couper le son');
  };
  sound.addEventListener('click', () => {
    FX.toggleMute();
    showSound();
  });
  showSound();

  UI.byId('reset').addEventListener('click', () => {
    if (!window.confirm('Effacer toute la partie ? C\'est définitif.')) return;
    resetting = true;
    localStorage.removeItem(KEY);
    tutorial.reset();
    window.location.reload();
  });

  enter();
  if (loaded.corrupted) UI.toast('Sauvegarde illisible : nouvelle partie.');
  else if (loaded.earned > 0 && loaded.offlineSeconds > 60) {
    UI.toast(`Pendant ton absence : +${UI.euros(loaded.earned)}`);
  }

  setInterval(tick, TICK_MS);
  setInterval(persist, SAVE_MS);
  window.addEventListener('pagehide', () => { tick(); persist(); });
  document.addEventListener('visibilitychange', () => { tick(); persist(); });
})(this);
