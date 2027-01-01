// Caméra, lumières et animation. Renvoie null si la 3D est indisponible : le jeu reste jouable.
(function (root) {
  const VIEW_SIZE = 6.4;

  const MOTIONS = {
    work: (node, base, t) => { node.position.y = base.y + Math.abs(Math.sin(t * 5)) * 0.05; },
    jump: (node, base, t) => { node.position.y = base.y + Math.abs(Math.sin(t * 4)) * 0.3; },
    sleep: (node, base, t) => { node.position.y = base.y + Math.sin(t * 1.5) * 0.02; },
    walk: (node, base, t) => { node.position.x = base.x + Math.sin(t) * 0.6; node.position.y = base.y + Math.abs(Math.sin(t * 6)) * 0.04; },
    ride: (node, base, t) => { node.position.x = ((t * 1.3) % 4.4) - 2.2; node.position.y = base.y + Math.abs(Math.sin(t * 9)) * 0.03; },
    spin: (node, base, t) => { node.rotation.y = t * 0.6; },
  };

  function createRenderer(canvas) {
    try {
      return new root.THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (error) {
      console.error('3D indisponible', error);
      return null;
    }
  }

  function createScene(canvas) {
    const THREE = root.THREE;
    const renderer = THREE && root.SETS ? createRenderer(canvas) : null;
    if (!renderer) return null;
    renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    camera.position.set(10, 9, 10);
    camera.lookAt(0, 0.6, 0);
    const sun = new THREE.DirectionalLight(0xfff1d6, 1.6);
    sun.position.set(4, 9, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9a98c, 2.0), sun);

    let current = null;
    let key = '';
    let zoom = 1;
    let previous = 0;

    function resize() {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      const aspect = width / height;
      const half = (VIEW_SIZE * zoom) / 2 / Math.min(1, aspect);
      Object.assign(camera, { left: -half * aspect, right: half * aspect, top: half, bottom: -half });
      camera.updateProjectionMatrix();
    }

    function show(view) {
      const nextKey = JSON.stringify(view);
      if (nextKey === key) return;
      key = nextKey;
      if (current) scene.remove(current.root);
      const built = root.SETS.build(view);
      current = { ...built, actors: built.actors.map((a) => ({ ...a, base: a.node.position.clone() })) };
      scene.add(current.root);
      zoom = built.zoom || 1;
      resize();
    }

    function frame(time) {
      const t = time / 1000;
      current?.update?.(Math.min(0.1, t - previous));
      previous = t;
      current?.actors.forEach((actor, i) => MOTIONS[actor.kind](actor.node, actor.base, t + i * 0.7));
      renderer.render(scene, camera);
      root.requestAnimationFrame(frame);
    }

    new root.ResizeObserver(resize).observe(canvas);
    root.requestAnimationFrame(frame);
    return { show };
  }

  root.SCENE = { createScene };
})(this);
