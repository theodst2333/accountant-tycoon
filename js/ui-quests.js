// Onglet « Objectifs ».
(function (root) {
  const { QUESTS, UI, FX } = root;
  const { el, row, euros } = UI;

  function createQuestUI(api) {
    const panel = el('div', {});
    let shownIds = [];
    const rows = Array.from({ length: QUESTS.VISIBLE }, (_, index) => row(panel, () => {
      api.update(QUESTS.claim(api.game(), shownIds[index]));
      api.persist();
      FX.play('cash');
      FX.confetti();
    }));
    const empty = el('p', { className: 'section-note' }, 'Tous les objectifs de cette étape sont faits. La suite après le diplôme.');
    panel.append(empty);

    const announced = new Set();

    return {
      panel,
      // Renvoie le nombre de récompenses à récupérer.
      render(game) {
        const list = QUESTS.active(game);
        shownIds = list.map((q) => q.id);
        empty.hidden = list.length > 0;
        rows.forEach(({ button, title, text, price, progress }, index) => {
          const quest = list[index];
          button.hidden = !quest;
          if (!quest) return;
          button.disabled = !quest.complete;
          button.classList.toggle('active', quest.complete);
          title.textContent = quest.text;
          text.textContent = `${UI.format(quest.progress)} / ${UI.format(quest.target)}`;
          progress.hidden = false;
          progress.value = quest.progress / quest.target;
          price.textContent = `${quest.complete ? 'Prendre ' : ''}${euros(quest.reward)}`;
        });
        list.forEach((quest) => {
          const key = `${quest.id}:${quest.target}`;
          if (quest.complete && !announced.has(key)) {
            announced.add(key);
            UI.toast(`Objectif atteint : ${quest.text}`);
            FX.play('win');
          }
        });
        return list.filter((q) => q.complete).length;
      },
    };
  }

  root.createQuestUI = createQuestUI;
})(this);
