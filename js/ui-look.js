// Menu « ton apparence ».
(function (root) {
  const { LOOK, UI } = root;
  const { el, byId } = UI;
  const LABELS = [['body', 'Toi'], ['outfit', 'Tenue'], ['skin', 'Peau'], ['hair', 'Cheveux'], ['cloth', 'Vêtement']];

  function createLookUI(api) {
    const overlay = el('div', { className: 'look', hidden: true });
    document.querySelector('.app').append(overlay);

    function choices(key, label) {
      const { look } = api.game();
      const buttons = LOOK.allowed(key, look.body).map((value) => {
        const color = value.startsWith('#');
        const button = el('button', { type: 'button', className: color ? 'dot' : 'choice' }, color ? '' : value);
        if (color) {
          button.style.background = value;
          button.setAttribute('aria-label', `${label} ${value}`);
        }
        button.setAttribute('aria-pressed', look[key] === value);
        button.addEventListener('click', () => {
          api.update({ look: LOOK.setLook(api.game().look, key, value) });
          api.persist();
          render();
        });
        return button;
      });
      return el('div', { className: 'look-row' }, el('span', {}, label), ...buttons);
    }

    function render() {
      overlay.replaceChildren(el('div', { className: 'look-panel' },
        el('strong', {}, 'Ton apparence'),
        el('small', {}, 'Visible dans ta chambre.'),
        ...LABELS.map(([key, label]) => choices(key, label)),
        el('button', { type: 'button', className: 'row', onclick: () => { overlay.hidden = true; } }, 'Terminé')));
    }

    byId('look').addEventListener('click', () => {
      render();
      overlay.hidden = false;
    });
  }

  root.createLookUI = createLookUI;
})(this);
