// Bulle de guidage, mise en évidence du bouton à toucher, et aide « ? ».
(function (root) {
  const { TUTORIAL, UI } = root;
  const { el, byId } = UI;
  const KEY = 'accountant-tycoon-tuto';

  function readProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      const valid = (n) => (Number.isInteger(n) && n >= 0 ? n : undefined);
      return { career: valid(saved?.career) };
    } catch (error) {
      console.error('Tutoriel : progression illisible', error);
      return {};
    }
  }

  // api : game() et showFirstTab().
  function createTutorialUI(api) {
    let progress = readProgress();
    let shownKey = null;
    const bubble = el('div', { className: 'coach', hidden: true });
    bubble.setAttribute('role', 'status');
    byId('stage').append(bubble);
    const help = el('div', { className: 'scratch', hidden: true });
    document.querySelector('.app').append(help);

    function store(index) {
      progress = { career: index };
      try {
        localStorage.setItem(KEY, JSON.stringify(progress));
      } catch (error) {
        console.error('Tutoriel : progression non enregistrée', error);
      }
    }

    // Un joueur déjà avancé n'est pas interrompu : il garde le bouton « ? ».
    function indexOf(game) {
      if (!TUTORIAL.guided(game)) return 0;
      if (progress.career === undefined) store(TUTORIAL.isFresh(game) ? 0 : TUTORIAL.STEPS.career.length);
      return progress.career;
    }

    const current = (game) => TUTORIAL.stepsFor(game)[indexOf(game)];

    function findTarget(target) {
      if (!target) return null;
      if (target.scene) return byId('stage');
      if (target.goal) return byId('goal');
      const title = [...byId('sheet').querySelectorAll('.row strong')].find((node) => node.textContent.startsWith(target.row));
      return title ? title.closest('.row') : byId('tabs').firstElementChild;
    }

    function highlight(step) {
      const target = findTarget(step?.target);
      document.querySelectorAll('.spot').forEach((node) => node !== target && node.classList.remove('spot'));
      target?.classList.add('spot');
      return target;
    }

    function show(game, step, index) {
      const total = TUTORIAL.stepsFor(game).length;
      const next = step.button && el('button', {
        type: 'button', className: 'next', onclick: () => { store(index + 1); render(api.game()); },
      }, step.button);
      const skip = el('button', {
        type: 'button', className: 'skip', onclick: () => { store(total); render(api.game()); },
      }, 'Passer le tutoriel');
      bubble.replaceChildren(el('small', {}, `${index + 1} / ${total}`), el('strong', {}, step.title),
        el('p', {}, step.text), ...(next ? [next] : []), skip);
      if (step.target?.row) api.showFirstTab();
      const target = highlight(step);
      if (target?.classList.contains('row')) {
        const sheet = byId('sheet');
        sheet.scrollTop += target.getBoundingClientRect().top - sheet.getBoundingClientRect().top - 8;
      }
    }

    function render(game) {
      const before = indexOf(game);
      const index = TUTORIAL.advance(game, before);
      if (index !== before) store(index);
      const step = current(game);
      const key = step ? String(index) : null;
      bubble.hidden = !step;
      if (key === shownKey) return highlight(step);
      shownKey = key;
      if (step) show(game, step, index);
      else highlight(null);
      return null;
    }

    function openHelp() {
      const game = api.game();
      const close = () => { help.hidden = true; };
      const replayable = TUTORIAL.guided(game);
      const replay = el('button', {
        type: 'button', className: 'row',
        onclick: () => { close(); store(0); shownKey = null; render(api.game()); },
      }, 'Revoir le tutoriel');
      help.replaceChildren(el('div', { className: 'ticket help' },
        el('strong', {}, 'Comment on joue ?'),
        ...TUTORIAL.HELP.flatMap(([title, text]) => [el('h3', {}, title), el('p', {}, text)]),
        ...(replayable ? [replay] : []),
        el('button', { type: 'button', className: 'row', onclick: close }, 'Fermer')));
      help.hidden = false;
    }

    byId('help').addEventListener('click', openHelp);

    return {
      render,
      active: (game) => Boolean(current(game)),
      reset: () => localStorage.removeItem(KEY),
    };
  }

  root.createTutorialUI = createTutorialUI;
})(this);
