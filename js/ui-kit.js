(function (root) {
  const SUFFIXES = ['', ' k', ' M', ' Md', ' Bn', ' Bd', ' Tn', ' Td', ' Qa', ' Qd', ' Qi', ' Qid'];
  const byId = (id) => document.getElementById(id);

  function format(value) {
    if (value < 1000) return value.toLocaleString('fr-FR', { maximumFractionDigits: value < 100 ? 1 : 0 });
    const step = Math.floor(Math.log10(value) / 3);
    if (step >= SUFFIXES.length) return value.toExponential(2).replace('.', ',');
    return (value / 1000 ** step).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + SUFFIXES[step];
  }

  function el(tag, props, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  // Une ligne d'action réutilisée à chaque image, pour ne jamais perdre un tapotement.
  function row(container, onClick) {
    const title = el('strong', {});
    const text = el('small', {});
    const price = el('span', { className: 'price' });
    const progress = el('progress', { max: 1, value: 0, hidden: true });
    const button = el('button', { type: 'button', className: 'row' },
      el('span', { className: 'label' }, title, text, progress), price);
    button.addEventListener('click', onClick);
    container.append(button);
    return { button, title, text, price, progress };
  }

  function bar() {
    const label = el('span', {});
    const progress = el('progress', { max: 1, value: 0 });
    const node = el('div', { className: 'bar' }, label, progress);
    return { node, label, progress };
  }

  function float(text, x, y) {
    const stage = byId('stage');
    const node = el('span', { className: 'float' }, text);
    node.style.left = `${x ?? stage.clientWidth * (0.35 + Math.random() * 0.3)}px`;
    node.style.top = `${y ?? stage.clientHeight * 0.45}px`;
    byId('floats').append(node);
    setTimeout(() => node.remove(), 1100);
  }

  let toastTimer = null;
  function toast(message) {
    byId('toast').replaceChildren(el('span', {}, message));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => byId('toast').replaceChildren(), 4000);
  }

  root.UI = { byId, el, row, bar, float, toast, format, euros: (value) => `${format(value)} €` };
})(this);
