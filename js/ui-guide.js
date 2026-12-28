// Ligne « prochaine action » et flèche sur le bouton à toucher.
(function (root) {
  const { GUIDE, UI } = root;
  const { byId } = UI;

  function findTarget(target) {
    if (!target) return null;
    if (target.goal) return byId('goal');
    if (target.scene) return null;
    const title = [...byId('sheet').querySelectorAll('.row strong')].find((node) => node.textContent.startsWith(target.row));
    // Ligne absente : elle est dans le premier onglet, on le désigne.
    return title ? title.closest('.row') : byId('tabs').firstElementChild;
  }

  function createGuideUI() {
    const line = byId('guide');

    function point(node) {
      document.querySelectorAll('.pointed').forEach((other) => other !== node && other.classList.remove('pointed'));
      node?.classList.add('pointed');
    }

    return {
      // muted : le tutoriel parle déjà.
      render(game, muted) {
        const tip = muted ? null : GUIDE.advise(game);
        line.hidden = !tip;
        if (!tip) return point(null);
        const { text, target, urgent } = tip;
        const message = `${urgent ? '⚠️' : '👉'} ${text}`;
        if (line.textContent !== message) line.textContent = message;
        line.classList.toggle('urgent', urgent);
        return point(findTarget(target));
      },
    };
  }

  root.createGuideUI = createGuideUI;
})(this);
