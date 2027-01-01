// La chambre avec les vrais modèles. Renvoie null si le chargeur est absent : sets.js garde les blocs.
(function (root) {
  const { THREE, KIT3D, LOOK } = root;
  const BED_LENGTH = 2.1;
  const HERO_HEIGHT = 1.75;
  const cache = new Map();

  function load(path) {
    if (!cache.has(path)) {
      const request = new root.GLTFLoader().loadAsync(`models/${path}.gltf`);
      // Un échec n'est pas mémorisé : le prochain affichage réessaie.
      request.catch(() => cache.delete(path));
      cache.set(path, request);
    }
    return cache.get(path);
  }

  function shadows(model) {
    model.traverse((node) => {
      if (node.isMesh) Object.assign(node, { castShadow: true, receiveShadow: true, frustumCulled: false });
    });
    return model;
  }

  const sizeOf = (model, precise) => new THREE.Box3().setFromObject(model, precise).getSize(new THREE.Vector3());

  async function furniture(holder, name, scale, [x, y, z], angle = 0) {
    const gltf = await load(`meubles/${name}`);
    const model = shadows(gltf.scene.clone(true));
    model.scale.setScalar(scale);
    model.position.set(x, y, z);
    model.rotation.y = angle;
    holder.add(model);
    return model;
  }

  function paint(model, look) {
    const { materials } = LOOK.outfitOf(look);
    model.traverse((node) => {
      if (!node.isMesh) return;
      const { name, color } = node.material;
      if (name === 'Skin') color.set(look.skin);
      else if (name.startsWith('Hair') || name === 'Eyebrows') color.set(look.hair);
      else if (materials.includes(name)) color.set(look.cloth);
    });
  }

  async function hero(holder, { activity, look }) {
    const gltf = await load(`persos/${LOOK.outfitOf(look).file}`);
    const model = shadows(gltf.scene);
    // Le modèle est réutilisé d'un affichage à l'autre : on repart toujours de zéro.
    model.position.set(0, 0, 0);
    model.rotation.set(0, 0, 0);
    model.scale.setScalar(1);
    model.updateMatrixWorld(true);
    model.scale.setScalar(HERO_HEIGHT / sizeOf(model, true).y);
    paint(model, look);
    const mixer = new THREE.AnimationMixer(model);
    const wanted = activity === 'reviser' ? 'Interact' : 'Idle_Neutral';
    mixer.clipAction(gltf.animations.find((clip) => clip.name.endsWith(wanted))).play();
    if (activity === 'dormir') {
      mixer.update(0);
      model.rotation.x = -Math.PI / 2;
      model.position.set(-1.75, 0.85, -0.45);
      holder.add(model);
      return null;
    }
    if (activity === 'reviser') {
      model.position.set(0.5, 0, -0.9);
      model.rotation.y = Math.PI;
    } else {
      model.position.set(0.3, 0.02, 0.5);
      model.rotation.y = Math.PI / 5;
    }
    holder.add(model);
    return mixer;
  }

  async function furnish(holder, view) {
    const bed = await load(`meubles/${view.items.includes('matelas') ? 'bed_single_A' : 'bed_single_B'}`);
    const size = sizeOf(bed.scene);
    const scale = BED_LENGTH / Math.max(size.x, size.z);
    const table = await load('meubles/table_medium');
    const height = sizeOf(table.scene).y * scale;
    const bedName = view.items.includes('matelas') ? 'bed_single_A' : 'bed_single_B';
    await Promise.all([
      furniture(holder, bedName, scale, [-1.75, 0, -1.25]),
      furniture(holder, 'table_medium', scale, [0.5, 0, -1.85]),
      furniture(holder, 'book_set', scale, [0.95, height, -1.95]),
      furniture(holder, 'chair_A', scale, [1.55, 0, -1.2], -Math.PI / 2),
      furniture(holder, 'shelf_B_large_decorated', scale, [1.85, 0, -2.25]),
      furniture(holder, 'pictureframe_large_A', scale, [-2.4, 1.5, 0.5], Math.PI / 2),
      furniture(holder, 'rug_rectangle_stripes_A', scale, [0.1, 0, 0.5]),
      furniture(holder, 'lamp_standing', scale, [-2.05, 0, 0.6]),
      furniture(holder, 'cactus_medium_A', scale, [1.9, 0, 1.8]),
      furniture(holder, 'armchair_pillows', scale, [-1.6, 0, 1.65], Math.PI / 2),
    ]);
    if (view.items.includes('ordi')) {
      holder.add(KIT3D.group([
        KIT3D.box(0.5, 0.04, 0.34, 0x8d99ae), KIT3D.box(0.5, 0.32, 0.03, 0x222a38, 0, 0.04, -0.17),
      ], 0.35, height, -1.75));
    }
  }

  function bedroom(view, fallback) {
    if (!root.GLTFLoader) return null;
    const holder = KIT3D.room(5, 0xc9a57b, 0xe8dcc8, 2.8);
    const built = { root: holder, actors: [], zoom: 0.98 };
    let mixer = null;
    built.update = (delta) => mixer?.update(delta);
    Promise.all([furnish(holder, view), hero(holder, view)])
      .then(([, loaded]) => { mixer = loaded; })
      .catch((error) => {
        console.error('Modèles indisponibles', error);
        const blocks = fallback(view);
        holder.clear();
        holder.add(blocks.root);
        built.actors.push(...blocks.actors.map((actor) => ({ ...actor, base: actor.node.position.clone() })));
      });
    return built;
  }

  root.BEDROOM3D = { build: bedroom };
})(this);
