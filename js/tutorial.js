// Étapes du tutoriel. Sans « done », l'étape attend que le joueur touche « Compris ».
// target : { row: nom de la ligne à toucher }, { scene: true } ou { goal: true }.
(function (root) {
  const PAID = ['babysitting', 'livreur', 'serveur'];

  const STEPS = {
    career: [
      { title: 'Bienvenue !', text: 'Tu es étudiant et fauché. Ton but : devenir patron du plus grand cabinet comptable du monde. Il faut gagner de l\'argent, réviser et passer des diplômes. Aucune notion de compta nécessaire.', button: 'C\'est parti' },
      { title: 'Gagne tes premiers euros', text: 'Touche « Baby-sitting ».', target: { row: 'Baby-sitting' },
        done: (g) => PAID.includes(g.career.task?.id) },
      { title: 'Ça travaille', text: 'Attends la fin de la barre. Toucher le dessin accélère.', target: { scene: true },
        done: (g) => !g.career.task },
      { title: 'Révise', text: 'Un diplôme demande des connaissances. Touche « Réviser ».', target: { row: 'Réviser' },
        done: (g) => g.career.task?.id === 'reviser' },
      { title: 'Repose-toi', text: 'Travailler et réviser coûtent de l\'énergie. Quand la révision est finie, touche « Dormir ».', target: { row: 'Dormir' },
        done: (g) => g.career.task?.id === 'dormir' },
      { title: 'Attention au loyer', text: 'Il est prélevé toutes les minutes. L\'onglet « Épargne » permet de mettre de l\'argent de côté.', button: 'Compris' },
      { title: 'Ton objectif', text: 'Tu passes le diplôme avec le bouton jaune. Perdu ? La ligne 👉 sous ce bouton dit toujours quoi faire et pourquoi.', target: { goal: true }, button: 'Compris' },
    ],
  };

  const HELP = [
    ['Le principe', 'Tu touches des boutons pour gagner de l\'argent, que tu réinvestis pour en gagner plus. C\'est ce qu\'on appelle un jeu « clicker » ou « idle ».'],
    ['Les études', 'Fais des petits boulots, révise, dors, paie ton loyer. Trois diplômes : DCG, DSCG puis DEC, ceux du métier d\'expert-comptable.'],
    ['Le cabinet', 'Recrute : ton équipe gagne de l\'argent toute seule, même quand tu n\'es pas là (quelques heures au plus).'],
    ['Fusionner', 'Tu repars de zéro avec un bonus définitif. Un cabinet assez gros ouvre en plus un nouveau pays.'],
  ];

  // Le guidage s'arrête au DCG : ensuite, le joueur mène son aventure seul.
  const guided = (game) => !game.firm && game.career.chapter === 0;
  const stepsFor = (game) => (guided(game) ? STEPS.career : []);

  // Avance tant que l'étape en cours est accomplie.
  function advance(game, index) {
    const steps = stepsFor(game);
    let next = index;
    while (next < steps.length && steps[next].done?.(game)) next += 1;
    return next;
  }

  const isFresh = (game) => guided(game) && game.career.knowledge === 0
    && game.career.items.length === 0 && game.career.savings === 0;

  const TUTORIAL = { STEPS, HELP, guided, stepsFor, advance, isFresh };

  if (typeof module !== 'undefined') module.exports = TUTORIAL;
  else root.TUTORIAL = TUTORIAL;
})(this);
