// L'apparence du personnage. outfits : [nom, fichier, matières recolorées par « Vêtement »].
(function (root) {
  const BODIES = {
    Homme: [['Sweat', 'h_Casual_Hoodie', ['Purple']], ['Décontracté', 'h_Casual_2', []], ['Costume', 'h_Suit', ['Suit']]],
    Femme: [['Décontractée', 'f_Casual', ['Orange']], ['Tailleur', 'f_Suit', ['Black']], ['Habillée', 'f_Formal', []]],
  };
  const COLORS = {
    skin: ['#f6d3bd', '#e0a878', '#b57a4f', '#7a4a30'],
    hair: ['#1d1612', '#5a3520', '#d9a441', '#b4462b'],
    cloth: ['#3a6ea5', '#1d7a54', '#c0392b', '#2b2b33'],
  };

  const defaultLook = () => ({ body: 'Homme', outfit: 'Sweat', skin: COLORS.skin[1], hair: COLORS.hair[1], cloth: COLORS.cloth[0] });

  const outfitsOf = (body) => BODIES[body].map(([name]) => name);

  const outfitOf = (look) => {
    const [, file, materials] = BODIES[look.body].find(([name]) => name === look.outfit);
    return { file, materials };
  };

  function allowed(key, body) {
    if (key === 'body') return Object.keys(BODIES);
    if (key === 'outfit') return outfitsOf(body);
    return COLORS[key] || [];
  }

  function setLook(look, key, value) {
    if (!allowed(key, look.body).includes(value)) throw new Error('Apparence inconnue');
    const next = { ...look, [key]: value };
    return key === 'body' ? { ...next, outfit: outfitsOf(value)[0] } : next;
  }

  // Sauvegarde venue du navigateur : chaque valeur inconnue revient à la valeur par défaut.
  function cleanLook(raw) {
    const base = defaultLook();
    const body = allowed('body').includes(raw?.body) ? raw.body : base.body;
    const pick = (key, fallback) => (allowed(key, body).includes(raw?.[key]) ? raw[key] : fallback);
    return {
      body,
      outfit: pick('outfit', outfitsOf(body)[0]),
      skin: pick('skin', base.skin),
      hair: pick('hair', base.hair),
      cloth: pick('cloth', base.cloth),
    };
  }

  const LOOK = { BODIES, COLORS, defaultLook, allowed, outfitOf, setLook, cleanLook };

  if (typeof module !== 'undefined') module.exports = LOOK;
  else root.LOOK = LOOK;
})(this);
