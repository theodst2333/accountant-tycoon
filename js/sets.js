// Les décors. Chaque fonction renvoie { root, actors } ; les acteurs sont animés par scene.js.
(function (root) {
  if (!root.KIT3D) return;
  const { box, ball, group, person, desk, plant, room } = root.KIT3D;
  const HERO = 0x1d7a54;
  const WORKER_COLORS = [0xe76f51, 0x2a9d8f, 0x457b9d, 0xe9c46a, 0x8d5fd3, 0xf4a261, 0x264653, 0xd1495b, 0x00798c, 0x30343f];

  const window3d = (x, z) => group([
    box(1.1, 0.9, 0.06, 0xffffff), box(0.96, 0.76, 0.08, 0x9fd8ff, 0, 0.07),
    box(0.05, 0.76, 0.1, 0xffffff, 0, 0.07),
  ], x, 1.1, z);

  const bed = (x, z, good) => group([
    box(1.0, 0.25, 1.8, 0x8a5a3b), box(0.94, good ? 0.3 : 0.14, 1.72, good ? 0x7fb4e8 : 0xa9a9b5, 0, 0.25),
    box(0.7, 0.14, 0.4, 0xffffff, 0, good ? 0.55 : 0.39, -0.6),
  ], x, 0, z);

  const bike = (x, z) => group([
    ball(0.5, 0x222222, -0.4, 0.25, 0), ball(0.5, 0x222222, 0.4, 0.25, 0),
    box(0.85, 0.08, 0.08, 0xd1495b, 0, 0.4), box(0.08, 0.3, 0.08, 0xd1495b, -0.2, 0.42),
    box(0.22, 0.07, 0.14, 0x222222, -0.2, 0.72), box(0.07, 0.4, 0.07, 0xd1495b, 0.34, 0.4),
  ], x, 0, z);

  function bedroom({ activity, items }) {
    const sleeping = activity === 'dormir';
    const studying = activity === 'reviser';
    const hero = person(HERO, sleeping ? { x: -1.3, z: -0.6 } : studying ? { x: 0.9, z: -0.8 } : { x: 0.2, z: 0.4 });
    if (sleeping) { hero.rotation.x = -Math.PI / 2; hero.position.set(-1.3, 0.75, -0.1); }
    if (studying) hero.rotation.y = Math.PI;
    const parts = [
      room(4.4, 0xc9a57b, 0xe8dcc8), window3d(0.3, -2.18),
      bed(-1.3, -0.9, items.includes('matelas')), desk(0.9, -1.55),
      box(0.3, 0.45, 0.02, 0xd1495b, -0.9, 1.3, -2.18), box(0.5, 0.06, 0.3, 0xe9c46a, 0.6, 0.66, -1.5),
      box(1.4, 0.04, 1.1, 0x457b9d, 0.3, 0, 0.6), plant(1.7, 1.5), hero,
    ];
    if (items.includes('velo')) parts.push(bike(-1.3, 1.4));
    if (items.includes('ordi')) parts.push(box(0.4, 0.04, 0.3, 0xd9d9e3, 1.2, 0.64, -1.45));
    return { root: group(parts), actors: [{ node: hero, kind: sleeping ? 'sleep' : 'work' }] };
  }

  function sitting() {
    const hero = person(HERO, { x: -0.5, z: 0.5 });
    const child = person(0xf4a261, { x: 0.7, z: 0.5, size: 0.62 });
    const parts = [
      room(4.4, 0xb98e68, 0xf2d0c4), window3d(0.8, -2.18),
      box(2, 0.45, 0.8, 0x8d5fd3, -0.6, 0, -1.5), box(2, 0.5, 0.2, 0x7a4ec0, -0.6, 0.45, -1.85),
      box(0.3, 0.3, 0.3, 0xd1495b, 0.4, 0, 1.2), box(0.3, 0.3, 0.3, 0x457b9d, 0.9, 0, 1.4),
      box(0.3, 0.3, 0.3, 0xe9c46a, 0.65, 0.3, 1.3), ball(0.4, 0x2a9d8f, -1.2, 0.2, 1.2), hero, child,
    ];
    return { root: group(parts), actors: [{ node: hero, kind: 'work' }, { node: child, kind: 'jump' }] };
  }

  function street() {
    const rider = group([bike(0, 0), person(HERO, { x: -0.15, y: 0.45, size: 0.9 }), box(0.4, 0.4, 0.35, 0x00b894, -0.45, 0.9)]);
    const house = (x, color, height) => group([
      box(1.1, height, 0.7, color), box(1.2, 0.2, 0.8, 0x8a3b2e, 0, height), box(0.3, 0.5, 0.05, 0x5b3a29, 0, 0, 0.36),
      box(0.25, 0.25, 0.05, 0x9fd8ff, -0.3, height - 0.5, 0.36), box(0.25, 0.25, 0.05, 0x9fd8ff, 0.3, height - 0.5, 0.36),
    ], x, 0, -1.6);
    const parts = [
      box(4.6, 0.3, 4.6, 0x7cbf6b, 0, -0.3), box(4.6, 0.02, 1.4, 0x555b66, 0, 0, 0.5),
      house(-1.5, 0xf2cc8f, 1.6), house(0, 0xe07a5f, 2.1), house(1.5, 0x81b29a, 1.4),
      plant(-1.8, 1.8), plant(1.8, 1.8), rider,
    ];
    rider.position.set(0, 0, 0.5);
    return { root: group(parts), actors: [{ node: rider, kind: 'ride' }] };
  }

  function cafe() {
    const table = (x, z) => group([
      box(0.1, 0.55, 0.1, 0x333333), box(0.8, 0.07, 0.8, 0xffffff, 0, 0.55),
      box(0.12, 0.16, 0.12, 0xd1495b, 0.15, 0.62), person(0x457b9d, { x: -0.65, size: 0.8 }),
    ], x, 0, z);
    const hero = person(0x222222, { x: 0.2, z: 0.3 });
    const tray = box(0.35, 0.03, 0.35, 0xc0c0c8, 0.34, 0.68, 0.1);
    hero.add(tray);
    const parts = [
      room(4.4, 0x9c6b4a, 0x2f5d50), box(1.8, 0.8, 0.5, 0x6d432c, -0.9, 0, -1.7),
      box(0.3, 0.4, 0.3, 0xc0c0c8, -1.3, 0.8, -1.7), table(1.3, -0.9), table(-0.8, 0.9), table(1.4, 1.3), hero,
    ];
    return { root: group(parts), actors: [{ node: hero, kind: 'walk' }] };
  }

  function lesson() {
    const hero = person(HERO, { x: -0.7, z: 0.2 });
    const pupil = person(0xf4a261, { x: 0.8, z: 0.9, size: 0.85 });
    pupil.rotation.y = Math.PI;
    const parts = [
      room(4.4, 0xc9a57b, 0xdce8d8), box(2.2, 1.1, 0.06, 0x2d4f3c, -0.3, 0.8, -2.18),
      box(0.8, 0.05, 0.03, 0xffffff, -0.6, 1.5, -2.14), box(1.2, 0.05, 0.03, 0xffffff, -0.3, 1.2, -2.14),
      desk(0.8, 0.3), pupil, hero,
    ];
    return { root: group(parts), actors: [{ node: hero, kind: 'work' }] };
  }

  function office({ chapter }) {
    const senior = chapter > 1;
    const hero = person(HERO, { x: 0.3, z: -0.5 });
    hero.rotation.y = Math.PI;
    const boss = person(0x30343f, { x: -1.3, z: 1.1, hair: 0xbbbbbb });
    const parts = [
      room(4.4, senior ? 0x8d99ae : 0xb8b2a7, senior ? 0x3d5a80 : 0xd8e2dc), window3d(-0.8, -2.18),
      desk(0.3, -1.1, senior ? 0x6d432c : 0xc08a55), plant(1.7, -1.7), boss, hero,
      box(0.4, 1.2, 0.8, 0x6c757d, -1.95, 0, -0.9),
    ];
    if (senior) parts.push(window3d(1.1, -2.18), box(0.6, 0.45, 0.45, 0xffffff, 1.6, 0, 0.4));
    else parts.push(box(0.5, 0.5, 0.4, 0xffffff, 0.1, 0.64, -1.2), box(0.45, 0.35, 0.4, 0xf4f1de, 1.5, 0, 0.6));
    return { root: group(parts), actors: [{ node: hero, kind: 'work' }, { node: boss, kind: 'walk' }] };
  }

  // Du local modeste à la tour : [sol, mur, nombre de fenêtres].
  const TIERS = [[0xc9a57b, 0xd8c8b0, 1], [0xbfc7d5, 0x3d5a80, 3], [0x8d99ae, 0x283655, 5], [0xe8e2d0, 0x14213d, 7]];

  const DECOR = {
    plante: () => group([box(0.45, 0.4, 0.45, 0xb3654a), ball(0.8, 0x2f8f57, 0, 0.9, 0), ball(0.55, 0x52b873, 0.2, 1.35, 0.1)], -3.05, 0, 1.7),
    expresso: () => group([box(0.7, 0.7, 0.5, 0x6d432c), box(0.4, 0.45, 0.35, 0xc0c0c8, 0, 0.7), box(0.1, 0.1, 0.1, 0xd1495b, 0, 0.85, 0.2)], -3, 0, -2.9),
    canape: () => group([box(0.8, 0.4, 1.6, 0xd1495b), box(0.22, 0.5, 1.6, 0xa53a4a, -0.3, 0.4)], -3, 0, 0.4),
    babyfoot: () => group([box(1.1, 0.25, 0.7, 0x2f8f57, 0, 0.5), box(0.1, 0.5, 0.1, 0x333333, -0.45), box(0.1, 0.5, 0.1, 0x333333, 0.45),
      box(1.3, 0.05, 0.05, 0xd9d9e3, 0, 0.82, -0.15), box(1.3, 0.05, 0.05, 0xd9d9e3, 0, 0.82, 0.15)], 1.6, 0, 3),
    aquarium: () => group([box(1.3, 0.5, 0.45, 0x444444), box(1.25, 0.65, 0.4, 0x48cae4, 0, 0.5), ball(0.18, 0xff9f1c, 0.2, 0.85, 0.22)], 2.6, 0, -3),
    trophee: () => group([box(0.9, 0.6, 0.4, 0x6d432c), box(0.18, 0.4, 0.18, 0xffc43d, -0.22, 0.6), ball(0.3, 0xffc43d, 0.2, 0.8, 0)], -1.7, 0, -3),
    statue: () => group([box(0.7, 0.3, 0.7, 0x888888), box(0.3, 0.7, 0.2, 0xffc43d, 0, 0.3), ball(0.34, 0xffc43d, 0, 1.2, 0)], 3, 0, -1.6),
    piano: () => group([box(1.1, 0.3, 0.8, 0x14141a, 0, 0.45), box(0.9, 0.06, 0.2, 0xffffff, 0, 0.75, 0.3), box(0.1, 0.45, 0.1, 0x14141a, -0.4), box(0.1, 0.45, 0.1, 0x14141a, 0.4)], -1.9, 0, 3),
    helico: () => group([box(0.9, 0.35, 0.5, 0xd1495b, 0, 0.25), box(1.5, 0.05, 0.12, 0x333333, 0, 0.75), box(0.7, 0.1, 0.1, 0xd1495b, -0.7, 0.4)], -0.4, 0, 3),
    fontaine: () => group([box(1, 0.25, 1, 0xd9d9e3), box(0.8, 0.08, 0.8, 0x48cae4, 0, 0.25), box(0.16, 0.6, 0.16, 0xd9d9e3, 0, 0.25), ball(0.35, 0x90e0ef, 0, 1, 0)], 3, 0, 0.4),
    robot: () => group([box(0.4, 0.5, 0.3, 0xc0c0c8, 0, 0.2), box(0.3, 0.3, 0.3, 0x8d99ae, 0, 0.72), ball(0.12, 0x48cae4, 0, 0.88, 0.17)], 3, 0, 1.8),
    dino: () => group([box(1.2, 0.18, 0.2, 0xf1e9d2, 0, 0.6), box(0.1, 0.6, 0.1, 0xf1e9d2, -0.3), box(0.1, 0.6, 0.1, 0xf1e9d2, 0.3), box(0.16, 0.6, 0.16, 0xf1e9d2, 0.6, 0.7), box(0.4, 0.22, 0.22, 0xf1e9d2, 0.75, 1.25)], 0.3, 0, -3),
    portail: () => group([box(0.12, 1.6, 0.12, 0x7b2cbf, -0.5), box(0.12, 1.6, 0.12, 0x7b2cbf, 0.5), box(1.12, 0.12, 0.12, 0x7b2cbf, 0, 1.6), box(0.85, 1.55, 0.03, 0xc77dff)], -3.1, 0, -1.6),
    couronne: () => group([box(0.55, 0.14, 0.55, 0xffc43d), box(0.12, 0.25, 0.12, 0xffc43d, -0.2, 0.14), box(0.12, 0.35, 0.12, 0xffc43d, 0, 0.14), box(0.12, 0.25, 0.12, 0xffc43d, 0.2, 0.14)], 0, 1.8, -2.6),
  };

  // Ton cabinet : un bureau par recrue visible, des immeubles par agence, puis le monde.
  function firm({ staff, towers, world, tier, decor }) {
    const [floor, wall, windows] = TIERS[tier];
    const perRow = 5;
    const workers = staff.slice(0, 25).map((level, i) => ({
      x: -2.4 + (i % perRow) * 1.2,
      z: -1.6 + Math.floor(i / perRow) * 1.0,
      level,
    }));
    const actors = [];
    const parts = [room(7, floor, wall, tier > 1 ? 2.6 : 2.2), ...decor.map((id) => DECOR[id]())];
    for (let i = 0; i < windows; i += 1) parts.push(window3d(-3 + (6 / windows) * (i + 0.5), -3.48));
    if (tier > 1) parts.push(box(1.8, 0.04, 1.4, 0xa53a4a, 0, 0, -2.7));
    const boss = person(HERO, { x: 0, z: -2.9 });
    parts.push(desk(0, -2.55, 0x6d432c), boss);
    actors.push({ node: boss, kind: 'work' });
    workers.forEach(({ x, z, level }) => {
      const worker = person(WORKER_COLORS[level], { x, z: z + 0.45, size: 0.72 });
      worker.rotation.y = Math.PI;
      const table = desk(x, z);
      table.scale.setScalar(0.78);
      parts.push(table, worker);
      actors.push({ node: worker, kind: 'work' });
    });
    for (let i = 0; i < Math.min(towers, 8); i += 1) {
      const height = 1.6 + (i % 3) * 0.7;
      parts.push(group([
        box(0.7, height, 0.7, i % 2 ? 0x8ecae6 : 0x219ebc),
        box(0.72, 0.08, 0.72, 0xffffff, 0, height * 0.35), box(0.72, 0.08, 0.72, 0xffffff, 0, height * 0.7),
      ], -3.2 + i * 0.95, 1.1, -4.6));
    }
    if (world) {
      const globe = group([ball(1.3, 0x3a86ff, 0, 0, 0), ball(0.6, 0x52b788, 0.35, 0.15, 0.35), ball(0.5, 0x52b788, -0.2, -0.1, 0.5)], 3, 3.1, -2);
      parts.push(globe);
      actors.push({ node: globe, kind: 'spin' });
    }
    parts.push(plant(-3.1, 3), plant(3.1, 3));
    // La ville grandit derrière le cabinet.
    for (let i = 0; i < [0, 0, 6, 10][tier]; i += 1) {
      parts.push(box(0.6, 1 + ((i * 7) % 5) * 0.45, 0.6, i % 3 ? 0x6c7a99 : 0x9fb3d9, -5, -0.3, -3.4 + i * 0.75));
    }
    return { root: group(parts), actors, zoom: 1.55 };
  }

  const TASK_SETS = { babysitting: sitting, livreur: street, serveur: cafe, cours: lesson };

  // La chambre utilise les vrais modèles, avec les blocs en secours.
  const home = (view) => root.BEDROOM3D?.build(view, bedroom) || bedroom(view);

  function build(view) {
    if (view.mode === 'firm') return firm(view);
    if (view.activity === 'dormir' || view.chapter === 0) return (TASK_SETS[view.activity] || home)(view);
    return office(view);
  }

  root.SETS = { build };
})(this);
