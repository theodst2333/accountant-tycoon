// Interface de la première partie : étudiant, alternant, collaborateur.
(function (root) {
  const { CAREER, CAREER_DATA: DATA, UI, FX } = root;
  const { el, row, bar, euros } = UI;

  function createCareerUI(api) {
    const career = () => api.game().career;
    const set = (next) => api.update({ career: next });
    const panels = [el('div', {}), el('div', {}), el('div', {})];
    const [activities, bank, shop] = panels;

    const taskRows = DATA.tasks.map((task) => ({
      task, ...row(activities, () => {
        set(CAREER.start(career(), task.id));
        FX.play('tap');
      }),
    }));

    const bankNote = el('p', { className: 'section-note' });
    bank.append(bankNote);
    const rateRows = DATA.saveRates.map((rate) => ({
      rate, ...row(bank, () => set(CAREER.setSaveRate(career(), rate))),
    }));

    const itemRows = DATA.items.map((item) => ({
      item, ...row(shop, () => {
        set(CAREER.buyItem(career(), item.id));
        FX.play('buy');
      }),
    }));

    const [energy, knowledge, rent] = [bar(), bar(), bar()];
    let shownEvent = null;

    function renderHud(state) {
      const chapter = DATA.chapters[state.chapter];
      UI.byId('stage-title').textContent = `${chapter.title} · ${chapter.goal}`;
      UI.byId('money').textContent = euros(state.cash);
      UI.byId('subline').textContent = `Épargne : ${euros(state.savings)}`;
      energy.label.textContent = `Énergie ${Math.floor(state.energy)}/${DATA.MAX_ENERGY}`;
      energy.progress.value = state.energy / DATA.MAX_ENERGY;
      knowledge.label.textContent = `Connaissances ${state.knowledge}/${chapter.knowledge}`;
      knowledge.progress.value = Math.min(1, state.knowledge / chapter.knowledge);
      const salary = chapter.salary ? `, salaire +${euros(chapter.salary)}` : '';
      rent.label.textContent = `Loyer −${euros(chapter.rent)}${salary} dans ${Math.ceil(state.rentTimer)} s`;
      rent.progress.value = 1 - state.rentTimer / DATA.RENT_PERIOD;
      const goal = UI.byId('goal');
      goal.hidden = false;
      goal.disabled = !CAREER.canGraduate(state);
      goal.textContent = `${chapter.goal} : ${euros(chapter.fee)} et ${chapter.knowledge} connaissances`;
    }

    function renderTask(state, { task, button, title, text, price, progress }) {
      button.hidden = !task.chapters.includes(state.chapter);
      const running = state.task?.id === task.id;
      const locked = (task.needs || 0) > state.knowledge;
      button.disabled = Boolean(state.task) || locked || state.energy < task.energy;
      button.classList.toggle('active', running);
      title.textContent = task.name;
      const cost = task.rest ? 'Récupère de l\'énergie' : `−${task.energy} énergie`;
      text.textContent = locked ? `Il faut ${task.needs} connaissances` : `${cost} · ${task.seconds} s`;
      price.textContent = task.pay ? `+${euros(CAREER.payOf(state, task.id))}` : task.rest ? 'Zzz' : `+${task.knowledge} savoir`;
      progress.hidden = !running;
      if (running) progress.value = 1 - state.task.left / task.seconds;
    }

    function renderLists(state) {
      taskRows.forEach((entry) => renderTask(state, entry));
      bankNote.textContent = `Ce que tu mets de côté rapporte ${DATA.INTEREST * 100} % à chaque loyer. `
        + 'Il paie le loyer et les diplômes, jamais les achats.';
      rateRows.forEach(({ rate, button, title, text, price }) => {
        button.classList.toggle('active', state.saveRate === rate);
        title.textContent = rate ? `Mettre ${rate * 100} % de côté` : 'Tout garder sur le compte';
        text.textContent = rate ? 'Sur chaque paie' : 'Disponible pour les achats';
        price.textContent = state.saveRate === rate ? 'Choisi' : 'Choisir';
      });
      itemRows.forEach(({ item, button, title, text, price }) => {
        const owned = state.items.includes(item.id);
        button.disabled = owned || state.cash < item.price;
        title.textContent = item.name;
        text.textContent = item.text;
        price.textContent = owned ? 'Acheté' : euros(item.price);
      });
    }

    function renderEvent(state) {
      if (state.eventId === shownEvent) return;
      shownEvent = state.eventId;
      const event = DATA.events.find((e) => e.id === state.eventId);
      if (!event) return UI.byId('popup').replaceChildren();
      const buttons = event.choices.map((choice, i) => el('button',
        { type: 'button', onclick: () => set(CAREER.choose(career(), i)) }, choice.label));
      return UI.byId('popup').replaceChildren(el('div', { className: 'event' },
        el('strong', {}, event.title), el('p', {}, event.text), ...buttons));
    }

    return {
      tabs: ['Activités', 'Épargne', 'Achats'],
      panels,
      enter() {
        shownEvent = null;
        UI.byId('bars').replaceChildren(energy.node, knowledge.node, rent.node);
        UI.byId('popup').replaceChildren();
        UI.byId('goal').onclick = () => {
          const next = CAREER.graduate(career());
          const solo = next.chapter === 1 ? 'DCG en poche ! À partir de maintenant, tu mènes ton aventure.' : DATA.chapters[next.chapter].story;
          UI.toast(next.done ? 'DEC en poche. Ton cabinet ouvre !' : solo);
          api.graduated(next);
        };
      },
      render({ career: state }) {
        renderHud(state);
        renderLists(state);
        renderEvent(state);
      },
      view: ({ career: state }) => ({
        mode: 'career', chapter: state.chapter, activity: state.task?.id || null, items: state.items,
      }),
      tap() {
        if (!career().task) return;
        set(CAREER.boost(career()));
        api.emit({ type: 'boost' });
        FX.play('tap');
      },
    };
  }

  root.createCareerUI = createCareerUI;
})(this);
