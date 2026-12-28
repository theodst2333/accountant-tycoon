// Briques 3D "low poly". Géométries et matières sont partagées : reconstruire un décor ne fuit pas.
(function (root) {
  const THREE = root.THREE;
  if (!THREE) return;

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const unitBall = new THREE.SphereGeometry(0.5, 14, 10);
  const materials = new Map();

  function material(color) {
    if (!materials.has(color)) materials.set(color, new THREE.MeshLambertMaterial({ color }));
    return materials.get(color);
  }

  function mesh(geometry, color, size, position) {
    const item = new THREE.Mesh(geometry, material(color));
    item.scale.set(...size);
    item.position.set(...position);
    item.castShadow = true;
    item.receiveShadow = true;
    return item;
  }

  // box(largeur, hauteur, profondeur, couleur, x, y du dessous, z)
  const box = (w, h, d, color, x = 0, y = 0, z = 0) => mesh(unitBox, color, [w, h, d], [x, y + h / 2, z]);
  const ball = (size, color, x, y, z) => mesh(unitBall, color, [size, size, size], [x, y, z]);

  function group(parts, x = 0, y = 0, z = 0) {
    const holder = new THREE.Group();
    holder.add(...parts);
    holder.position.set(x, y, z);
    return holder;
  }

  function person(shirt, { x = 0, z = 0, y = 0, size = 1, hair = 0x3b2a20 } = {}) {
    const figure = group([
      box(0.14, 0.3, 0.16, 0x2f3b52, -0.1), box(0.14, 0.3, 0.16, 0x2f3b52, 0.1),
      box(0.42, 0.42, 0.26, shirt, 0, 0.3),
      box(0.1, 0.34, 0.12, shirt, -0.27, 0.36), box(0.1, 0.34, 0.12, shirt, 0.27, 0.36),
      ball(0.38, 0xf1c39c, 0, 0.92, 0),
      ball(0.36, hair, 0, 1.03, -0.04),
    ], x, y, z);
    figure.scale.setScalar(size);
    return figure;
  }

  const desk = (x, z, color = 0xc08a55) => group([
    box(1.1, 0.08, 0.6, color, 0, 0.56),
    box(0.08, 0.56, 0.5, color, -0.48), box(0.08, 0.56, 0.5, color, 0.48),
    box(0.46, 0.32, 0.05, 0x222a38, 0, 0.7, -0.12),
    box(0.4, 0.26, 0.02, 0x8fd3ff, 0, 0.73, -0.09),
    box(0.1, 0.08, 0.08, 0x222a38, 0, 0.64, -0.12),
  ], x, 0, z);

  const plant = (x, z) => group([
    box(0.3, 0.28, 0.3, 0xb3654a),
    ball(0.45, 0x3f9b5f, 0, 0.55, 0), ball(0.3, 0x52b873, 0.12, 0.78, 0.05),
  ], x, 0, z);

  // Sol et deux murs : la vue isométrique classique des jeux de gestion.
  function room(size, floor, wall, height = 2.4) {
    const half = size / 2;
    return group([
      box(size, 0.3, size, floor, 0, -0.3),
      box(size, height, 0.2, wall, 0, 0, -half - 0.1),
      box(0.2, height, size, wall, -half - 0.1, 0, 0),
    ]);
  }

  root.KIT3D = { box, ball, group, person, desk, plant, room };
})(this);
