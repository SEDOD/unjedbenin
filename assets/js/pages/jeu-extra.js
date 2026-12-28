/* ========================================
   UNJED-BENIN - Page Jeu : jeux réflexifs supplémentaires
   1. Quiz chronométré   2. Dilemmes citoyens   3. Mémoire des valeurs
   4. Budget solidaire   5. Code secret
   Bilingue FR/EN (suit l'attribut lang de <html>), meilleurs scores en localStorage.
   ======================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  function lang() { return root.getAttribute("lang") === "en" ? "en" : "fr"; }
  function T(o) { return typeof o === "string" ? o : (o[lang()] || o.fr); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function stars(n) { return "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n); }
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem("unjed-game-" + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem("unjed-game-" + k, JSON.stringify(v)); } catch (e) { /* ignoré */ } }
  };
  /* Mot du jeu : toujours en majuscules (demande : « uniquement les mots du jeu ») */
  function W(s) { return '<span class="gw">' + esc(s) + "</span>"; }

  var S = {
    start:   { fr: "Commencer", en: "Start" },
    replay:  { fr: "Rejouer", en: "Play again" },
    next:    { fr: "Suivant", en: "Next" },
    best:    { fr: "Meilleur score", en: "Best score" },
    score:   { fr: "Score", en: "Score" },
    level:   { fr: "Niveau", en: "Level" },
    check:   { fr: "Vérifier", en: "Check" },
    hint:    { fr: "Indice", en: "Hint" },
    none:    { fr: "—", en: "—" }
  };

  var renderers = [];
  new MutationObserver(function () { renderers.forEach(function (r) { r(); }); })
    .observe(root, { attributes: true, attributeFilter: ["lang"] });

  /* ==========================================================
     1. QUIZ CHRONOMETRE
     ========================================================== */
  function Q(lvl, qfr, qen, opts, a, efr, een) {
    return { lvl: lvl, q: { fr: qfr, en: qen }, o: opts.map(function (x) { return { fr: x[0], en: x[1] }; }), a: a, e: { fr: efr, en: een } };
  }
  var QUIZ = [
    Q(1, "Que signifie UNJED-BENIN ?", "What does UNJED-BENIN stand for?",
      [["Union Nationale des Jeunes Entrepreneurs pour le Développement du Bénin", "National Union of Young Entrepreneurs for the Development of Benin"],
       ["Union Nationale des Jeunes Engagés pour le Développement du Bénin", "National Union of Committed Youth for the Development of Benin"],
       ["Union des Jeunes Étudiants pour le Développement", "Union of Young Students for Development"],
       ["Unité Nationale de la Jeunesse pour l'Éducation et le Développement", "National Youth Unity for Education and Development"]], 1,
      "L'UNJED-BENIN est l'Union Nationale des Jeunes Engagés pour le Développement du Bénin.", "UNJED-BENIN is the National Union of Committed Youth for the Development of Benin."),
    Q(1, "L'UNJED-BENIN est une organisation…", "UNJED-BENIN is an organization that is…",
      [["politique et confessionnelle", "political and religious"], ["apolitique et laïque", "non-political and secular"],
       ["commerciale et lucrative", "commercial and for-profit"], ["gouvernementale", "governmental"]], 1,
      "Elle est apolitique et laïque, au service de toute la jeunesse.", "It is non-political and secular, serving all young people."),
    Q(1, "Laquelle de ces valeurs est une valeur de l'UNJED-BENIN ?", "Which of these is a value of UNJED-BENIN?",
      [["Compétition à tout prix", "Competition at all costs"], ["Individualisme", "Individualism"], ["Intégrité", "Integrity"], ["Profit", "Profit"]], 2,
      "Nos valeurs : inclusion, solidarité, excellence, intégrité, citoyenneté, engagement.", "Our values: inclusion, solidarity, excellence, integrity, citizenship, commitment."),
    Q(1, "Quelle valeur signifie « Chaque jeune a sa place, sans distinction » ?", "Which value means “Every young person has a place, without distinction”?",
      [["Excellence", "Excellence"], ["Inclusion", "Inclusion"], ["Intégrité", "Integrity"], ["Solidarité", "Solidarity"]], 1,
      "C'est la définition de l'inclusion.", "That is the definition of inclusion."),
    Q(2, "Quelle est l'instance suprême de décision de l'Union ?", "Which is the Union's supreme decision-making body?",
      [["Le Bureau Exécutif National", "The National Executive Bureau"], ["Le Commissariat aux Comptes", "The Audit Commission"],
       ["L'Assemblée Générale", "The General Assembly"], ["Le Secrétariat Permanent", "The Permanent Secretariat"]], 2,
      "L'Assemblée Générale définit les grandes orientations de l'Union.", "The General Assembly sets the Union's major orientations."),
    Q(2, "Quel organe contrôle et vérifie la gestion financière de l'Union ?", "Which body checks and verifies the Union's financial management?",
      [["Le Commissariat aux Comptes", "The Audit Commission"], ["Le Cabinet du Président Exécutif", "The Executive President's Office"],
       ["Les Commissions Techniques", "The Technical Commissions"], ["Les Structures Spécialisées", "The Specialised Structures"]], 0,
      "Le Commissariat aux Comptes garantit la transparence financière.", "The Audit Commission guarantees financial transparency."),
    Q(2, "Combien de domaines d'intervention compte la mission de l'UNJED-BENIN ?", "How many fields of intervention does UNJED-BENIN's mission cover?",
      [["4", "4"], ["5", "5"], ["6", "6"], ["8", "8"]], 2,
      "Six domaines : éducation et formation, leadership, insertion, solidarité et inclusion, culture-sport-environnement, droits humains et santé.",
      "Six fields: education and training, leadership, integration, solidarity and inclusion, culture-sport-environment, human rights and health."),
    Q(2, "Quelle valeur de leadership correspond à « Une gestion claire et honnête, redevable devant les membres » ?", "Which leadership value matches “Clear and honest management, accountable to members”?",
      [["Discipline", "Discipline"], ["Transparence", "Transparency"], ["Engagement citoyen", "Civic commitment"], ["Excellence", "Excellence"]], 1,
      "C'est la transparence, l'une des trois valeurs de leadership avec la discipline et l'engagement citoyen.",
      "That is transparency, one of the three leadership values along with discipline and civic commitment."),
    Q(3, "Lequel de ces domaines n'est PAS l'un des six domaines d'intervention ?", "Which of these is NOT one of the six fields of intervention?",
      [["Droits humains et santé", "Human rights and health"], ["Commerce et industrie", "Trade and industry"],
       ["Culture, sport et environnement", "Culture, sport and environment"], ["Insertion économique et socioprofessionnelle", "Economic and socio-professional integration"]], 1,
      "Le commerce et l'industrie ne font pas partie des six domaines de la mission.", "Trade and industry are not among the six fields of the mission."),
    Q(3, "Quelle structure fait partie des démembrements territoriaux de l'Union ?", "Which structure is part of the Union's territorial branches?",
      [["Le Commissariat aux Comptes", "The Audit Commission"], ["Le Cabinet du Président Exécutif", "The Executive President's Office"],
       ["Les Structures Départementales", "The Departmental Structures"], ["Le Secrétariat Permanent", "The Permanent Secretariat"]], 2,
      "Les structures départementales et communales relaient l'action de l'Union sur le territoire.", "Departmental and communal structures relay the Union's action across the territory."),
    Q(3, "En quelle année la Constitution actuelle du Bénin a-t-elle été adoptée ?", "In which year was Benin's current Constitution adopted?",
      [["1960", "1960"], ["1975", "1975"], ["1990", "1990"], ["2006", "2006"]], 2,
      "Elle date de 1990, après la Conférence nationale.", "It dates from 1990, after the National Conference."),
    Q(3, "Quelle est la devise du Bénin ?", "What is Benin's motto?",
      [["Unité – Travail – Progrès", "Unity – Work – Progress"], ["Fraternité – Justice – Travail", "Fraternity – Justice – Work"],
       ["Liberté – Égalité – Fraternité", "Liberty – Equality – Fraternity"], ["Paix – Travail – Patrie", "Peace – Work – Homeland"]], 1,
      "La devise du Bénin est « Fraternité – Justice – Travail ».", "Benin's motto is “Fraternity – Justice – Work”.")
  ];
  var QZ_TIME = { 1: 20, 2: 25, 3: 30 };
  var QZ_BASE = { 1: 10, 2: 20, 3: 30 };
  var QZ_MAX = 0;
  QUIZ.forEach(function (q) { QZ_MAX += Math.round(QZ_BASE[q.lvl] * 1.5); });

  var quiz = { phase: "intro", list: [], i: 0, score: 0, ok: 0, left: 0, locked: false, pick: -2, gain: 0, timer: null };
  var quizEl = document.getElementById("xg-quiz");

  function quizStart() {
    var byLvl = [1, 2, 3].map(function (l) { return shuffle(QUIZ.filter(function (q) { return q.lvl === l; })); });
    quiz.list = [].concat(byLvl[0], byLvl[1], byLvl[2]).map(function (q) {
      return { lvl: q.lvl, q: q.q, e: q.e, opts: shuffle(q.o.map(function (o, k) { return { t: o, ok: k === q.a }; })) };
    });
    quiz.i = 0; quiz.score = 0; quiz.ok = 0; quiz.phase = "play";
    quizQuestion();
  }
  function quizQuestion() {
    var cur = quiz.list[quiz.i];
    quiz.left = QZ_TIME[cur.lvl]; quiz.locked = false; quiz.pick = -2; quiz.gain = 0;
    clearInterval(quiz.timer);
    quiz.timer = setInterval(quizTick, 100);
    quizRender();
  }
  function quizTick() {
    if (quiz.locked) return;
    quiz.left = Math.max(0, quiz.left - 0.1);
    var cur = quiz.list[quiz.i], bar = document.getElementById("qz-bar"), sec = document.getElementById("qz-sec");
    if (bar) { var pct = quiz.left / QZ_TIME[cur.lvl] * 100; bar.style.width = pct + "%"; bar.classList.toggle("low", pct < 30); }
    if (sec) sec.textContent = Math.ceil(quiz.left) + " s";
    if (quiz.left <= 0) quizAnswer(-1);
  }
  function quizAnswer(k) {
    if (quiz.locked) return;
    quiz.locked = true; quiz.pick = k;
    clearInterval(quiz.timer);
    var cur = quiz.list[quiz.i];
    if (k >= 0 && cur.opts[k].ok) {
      quiz.gain = QZ_BASE[cur.lvl] + Math.round(QZ_BASE[cur.lvl] * 0.5 * quiz.left / QZ_TIME[cur.lvl]);
      quiz.score += quiz.gain; quiz.ok++;
    }
    quizRender();
  }
  function quizRender() {
    if (!quizEl) return;
    var best = store.get("quiz-best") || 0, h = "";
    if (quiz.phase === "intro") {
      h = '<div class="xg-card xg-center"><h3>' + T({ fr: "Prêt à relever le défi ?", en: "Ready for the challenge?" }) + "</h3>" +
        '<ul class="xg-rules"><li>' + T({ fr: "12 questions réparties en 3 niveaux de difficulté croissante.", en: "12 questions across 3 increasing difficulty levels." }) + "</li>" +
        "<li>" + T({ fr: "Un chronomètre par question : plus vous répondez vite, plus vous gagnez de points.", en: "A timer for each question: the faster you answer, the more points you earn." }) + "</li>" +
        "<li>" + T({ fr: "Une bonne réponse expliquée à chaque question : on apprend en jouant.", en: "Each answer is explained: you learn while playing." }) + "</li></ul>" +
        (best ? '<p class="xg-best">' + T(S.best) + " : <strong>" + best + " / " + QZ_MAX + "</strong></p>" : "") +
        '<button type="button" class="btn btn-green" data-act="start">' + T(S.start) + "</button></div>";
    } else if (quiz.phase === "play") {
      var cur = quiz.list[quiz.i], tot = QZ_TIME[cur.lvl];
      h = '<div class="xg-card"><div class="xg-top"><span>' + T({ fr: "Question", en: "Question" }) + " " + (quiz.i + 1) + " / " + quiz.list.length +
        '</span><span class="xg-badge lvl' + cur.lvl + '">' + T(S.level) + " " + cur.lvl + '</span><span class="xg-score">' + T(S.score) + " : " + quiz.score + "</span></div>" +
        '<div class="xg-timer"><i id="qz-bar" style="width:' + (quiz.left / tot * 100) + '%"></i></div><div class="xg-sec" id="qz-sec">' + Math.ceil(quiz.left) + " s</div>" +
        '<h3 class="xg-q">' + esc(T(cur.q)) + '</h3><div class="xg-opts">';
      cur.opts.forEach(function (o, k) {
        var cls = "xg-opt";
        if (quiz.locked) { if (o.ok) cls += " good"; else if (k === quiz.pick) cls += " bad"; }
        h += '<button type="button" class="' + cls + '" data-act="ans" data-k="' + k + '"' + (quiz.locked ? " disabled" : "") + ">" + esc(T(o.t)) + "</button>";
      });
      h += "</div>";
      if (quiz.locked) {
        var verdict = quiz.pick === -1 ? T({ fr: "Temps écoulé !", en: "Time's up!" })
          : (quiz.gain ? T({ fr: "Bonne réponse", en: "Correct" }) + " (+" + quiz.gain + ")" : T({ fr: "Pas tout à fait…", en: "Not quite…" }));
        h += '<p class="xg-fb ' + (quiz.gain ? "ok" : "ko") + '"><strong>' + verdict + "</strong> " + esc(T(cur.e)) + "</p>" +
          '<div class="xg-actions"><button type="button" class="btn btn-green" data-act="next">' +
          (quiz.i === quiz.list.length - 1 ? T({ fr: "Voir mon résultat", en: "See my result" }) : T(S.next)) + "</button></div>";
      }
      h += "</div>";
    } else {
      var pct = quiz.score / QZ_MAX;
      var title = pct >= 0.75 ? T({ fr: "Ambassadeur de l'UNJED !", en: "UNJED Ambassador!" })
        : pct >= 0.5 ? T({ fr: "Leader en devenir", en: "Leader in the making" }) : T({ fr: "Jeune engagé", en: "Committed youth" });
      h = '<div class="xg-card xg-center"><h3>' + title + "</h3>" +
        '<p class="xg-big">' + quiz.score + " / " + QZ_MAX + "</p>" +
        "<p>" + quiz.ok + " / " + quiz.list.length + " " + T({ fr: "bonnes réponses", en: "correct answers" }) + "</p>" +
        '<p class="xg-best">' + T(S.best) + " : <strong>" + best + " / " + QZ_MAX + "</strong></p>" +
        '<button type="button" class="btn btn-green" data-act="start">' + T(S.replay) + "</button></div>";
    }
    quizEl.innerHTML = h;
  }
  if (quizEl) {
    quizEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b) return;
      var a = b.getAttribute("data-act");
      if (a === "start") quizStart();
      else if (a === "ans") quizAnswer(parseInt(b.getAttribute("data-k"), 10));
      else if (a === "next") {
        if (quiz.i < quiz.list.length - 1) { quiz.i++; quizQuestion(); }
        else {
          quiz.phase = "end";
          if (quiz.score > (store.get("quiz-best") || 0)) store.set("quiz-best", quiz.score);
          quizRender();
        }
      }
    });
    renderers.push(quizRender); quizRender();
  }

  /* ==========================================================
     2. DILEMMES CITOYENS
     ========================================================== */
  function D(value, sfr, sen, opts) {
    return { value: value, s: { fr: sfr, en: sen }, o: opts.map(function (x) { return { t: { fr: x[0], en: x[1] }, pts: x[2], why: { fr: x[3], en: x[4] } }; }) };
  }
  var DILEMMAS = [
    D({ fr: "Intégrité", en: "Integrity" },
      "Vous êtes trésorier d'une cellule locale. Après une activité, il reste 15 000 FCFA. Un ami membre vous demande de « les emprunter quelques jours ».",
      "You are treasurer of a local cell. After an activity, 15,000 FCFA remain. A fellow member asks to “borrow it for a few days”.",
      [["Refuser poliment, noter le solde dans le rapport financier et le remettre à la caisse.", "Politely refuse, record the balance in the financial report and return it to the fund.", 2,
        "Les fonds de l'Union appartiennent à tous : les consigner protège la confiance et le travail du Commissariat aux Comptes.", "The Union's funds belong to everyone: recording them protects trust and the work of the Audit Commission."],
       ["Accepter, à condition que l'ami signe une reconnaissance de dette.", "Accept, provided your friend signs an IOU.", 1,
        "L'intention est honnête, mais un prêt personnel avec l'argent de l'Union reste une mauvaise pratique.", "The intention is honest, but a personal loan from the Union's money is still bad practice."],
       ["Accepter : personne ne le saura, et il remboursera.", "Accept: nobody will know and he will pay it back.", 0,
        "L'intégrité, c'est agir de la même façon que l'on soit vu ou non.", "Integrity means acting the same way whether or not you are seen."]]),
    D({ fr: "Transparence", en: "Transparency" },
      "Le bureau doit choisir un prestataire pour une assemblée. Vous siégez dans la commission, et l'entreprise de votre cousin a soumis un devis.",
      "The bureau must choose a provider for an assembly. You sit on the committee, and your cousin's company has submitted a quote.",
      [["Déclarer le lien familial, vous retirer de la décision et laisser les autres comparer les devis.", "Declare the family link, step out of the decision and let the others compare the quotes.", 2,
        "Déclarer un conflit d'intérêts est la base d'une gestion transparente et redevable devant les membres.", "Declaring a conflict of interest is the basis of transparent management accountable to members."],
       ["Ne rien dire, mais voter pour le devis objectivement le meilleur.", "Say nothing, but vote for the objectively best quote.", 1,
        "Même avec de bonnes intentions, le silence laisse planer un doute sur l'équité du choix.", "Even with good intentions, silence leaves doubt about the fairness of the choice."],
       ["Pousser discrètement le bureau à retenir l'entreprise de votre cousin.", "Quietly push the bureau to pick your cousin's company.", 0,
        "C'est un conflit d'intérêts caché : il trahit la confiance des membres.", "That is a hidden conflict of interest: it betrays members' trust."]]),
    D({ fr: "Solidarité", en: "Solidarity" },
      "Un membre de votre section n'a plus l'argent du transport pour la formation régionale. Il pense abandonner.",
      "A member of your section can no longer afford transport to the regional training. He is thinking of dropping out.",
      [["Mobiliser la section pour une solution collective (covoiturage, cotisation volontaire) dans le respect de sa dignité.", "Rally the section for a collective solution (carpooling, voluntary contribution) while respecting his dignity.", 2,
        "L'entraide et le partage sont au cœur de nos actions, et personne ne doit rester au bord du chemin.", "Mutual aid and sharing are at the heart of our actions, and nobody should be left behind."],
       ["Lui conseiller de suivre la prochaine session, plus proche.", "Advise him to attend the next, closer session.", 1,
        "Réaliste, mais vous n'avez pas essayé de mobiliser le groupe pour l'aider.", "Realistic, but you did not try to mobilise the group to help."],
       ["Le laisser gérer seul : chacun ses problèmes.", "Leave him to manage alone: everyone has their own problems.", 0,
        "Ce réflexe est l'opposé de la solidarité qui fait la force de l'Union.", "That reflex is the opposite of the solidarity that gives the Union its strength."]]),
    D({ fr: "Inclusion", en: "Inclusion" },
      "Vous organisez une journée de reboisement. Une jeune fille en situation de handicap moteur veut participer ; certains disent que ce sera compliqué.",
      "You are organising a tree-planting day. A young woman with a mobility disability wants to take part; some say it will be complicated.",
      [["L'impliquer en lui confiant des rôles adaptés (pépinière, accueil, sensibilisation) et adapter le lieu.", "Involve her with suitable roles (nursery, welcome desk, awareness) and adapt the site.", 2,
        "Chaque jeune a sa place : l'inclusion consiste à adapter l'activité, pas à écarter la personne.", "Every young person has a place: inclusion means adapting the activity, not excluding the person."],
       ["La remercier et lui proposer de venir simplement regarder.", "Thank her and suggest she just comes to watch.", 1,
        "Bonne intention, mais elle reste spectatrice au lieu d'être actrice de l'action.", "Good intention, but she stays a spectator instead of an actor."],
       ["Lui dire que l'activité n'est pas adaptée pour elle.", "Tell her the activity is not suitable for her.", 0,
        "C'est une discrimination : l'Union s'engage pour des jeunes « sans distinction ».", "That is discrimination: the Union stands for youth “without distinction”."]]),
    D({ fr: "Citoyenneté", en: "Citizenship" },
      "Un groupe WhatsApp relaie une fausse alerte sanitaire alarmante qui pourrait provoquer la panique chez de nombreux jeunes.",
      "A WhatsApp group is relaying an alarming false health alert that could cause panic among many young people.",
      [["Vérifier auprès de sources officielles avant de partager, puis corriger la rumeur si elle est fausse.", "Check official sources before sharing, then correct the rumour if it is false.", 2,
        "Un citoyen responsable protège l'information : vérifier, puis informer.", "A responsible citizen protects information: verify, then inform."],
       ["Ne pas partager le message mais ne rien dire.", "Do not share the message but say nothing.", 1,
        "Vous évitez d'aggraver la rumeur, mais vous laissez les autres dans l'erreur.", "You avoid worsening the rumour, but leave others in error."],
       ["Le transférer à tous « au cas où ».", "Forward it to everyone “just in case”.", 0,
        "Partager sans vérifier alimente la désinformation et peut mettre des personnes en danger.", "Sharing without checking fuels disinformation and can put people at risk."]]),
    D({ fr: "Excellence", en: "Excellence" },
      "Vous devez remettre le rapport d'activités vendredi. Jeudi soir, il manque des chiffres de terrain.",
      "You must submit the activity report on Friday. On Thursday evening, some field figures are missing.",
      [["Contacter les responsables de terrain, signaler honnêtement ce qui manque et demander un court délai si nécessaire.", "Contact the field leads, honestly flag what is missing and ask for a short extension if needed.", 2,
        "L'excellence, c'est la qualité ET l'honnêteté : un rapport fiable vaut mieux qu'un rapport rapide.", "Excellence is quality AND honesty: a reliable report is better than a quick one."],
       ["Remettre le rapport incomplet sans le signaler.", "Submit the incomplete report without saying so.", 1,
        "Vous respectez la date, mais vous cachez une faiblesse au lieu de la corriger.", "You meet the deadline but hide a weakness instead of fixing it."],
       ["Inventer des chiffres plausibles pour finir à temps.", "Invent plausible figures to finish on time.", 0,
        "Falsifier des données trahit l'intégrité et peut fausser des décisions importantes.", "Falsifying data betrays integrity and can distort important decisions."]])
  ];
  var dil = { phase: "intro", list: [], i: 0, pts: 0, pick: -1, log: [] };
  var dilEl = document.getElementById("xg-dilemma");

  function dilRender() {
    if (!dilEl) return;
    var best = store.get("dilemma-best"), max = DILEMMAS.length * 2, h = "";
    if (dil.phase === "intro") {
      h = '<div class="xg-card xg-center"><h3>' + T({ fr: "Que feriez-vous à leur place ?", en: "What would you do in their place?" }) + "</h3>" +
        '<ul class="xg-rules"><li>' + T({ fr: "6 situations réelles de la vie d'une organisation de jeunesse.", en: "6 real-life situations from a youth organisation." }) + "</li>" +
        "<li>" + T({ fr: "Chaque choix est évalué à la lumière des valeurs de l'UNJED-BENIN : 2 points pour le meilleur choix, 1 pour un choix acceptable, 0 sinon.", en: "Each choice is judged against UNJED-BENIN's values: 2 points for the best choice, 1 for an acceptable one, 0 otherwise." }) + "</li>" +
        "<li>" + T({ fr: "Pas de chrono : prenez le temps de réfléchir, rien n'est évident.", en: "No timer: take time to think, nothing is obvious." }) + "</li></ul>" +
        (best !== null && best !== undefined ? '<p class="xg-best">' + T(S.best) + " : <strong>" + best + " / " + max + "</strong></p>" : "") +
        '<button type="button" class="btn btn-green" data-act="start">' + T(S.start) + "</button></div>";
    } else if (dil.phase === "play") {
      var cur = dil.list[dil.i], done = dil.pick >= 0;
      h = '<div class="xg-card"><div class="xg-top"><span>' + T({ fr: "Situation", en: "Situation" }) + " " + (dil.i + 1) + " / " + dil.list.length +
        '</span><span class="xg-badge val">' + T({ fr: "Valeur testée", en: "Value tested" }) + " : " + W(T(cur.value)) + "</span></div>" +
        '<p class="xg-q xg-story">' + esc(T(cur.s)) + '</p><div class="xg-opts">';
      cur.o.forEach(function (o, k) {
        var cls = "xg-opt";
        if (done) cls += o.pts === 2 ? " good" : (k === dil.pick ? (o.pts === 1 ? " mid" : " bad") : "");
        h += '<button type="button" class="' + cls + '" data-act="ans" data-k="' + k + '"' + (done ? " disabled" : "") + ">" + esc(T(o.t)) + "</button>";
      });
      h += "</div>";
      if (done) {
        var ch = cur.o[dil.pick];
        h += '<p class="xg-fb ' + (ch.pts === 2 ? "ok" : (ch.pts === 1 ? "mid" : "ko")) + '"><strong>+' + ch.pts + " " + T({ fr: "point(s)", en: "point(s)" }) + ".</strong> " + esc(T(ch.why)) + "</p>" +
          '<div class="xg-actions"><button type="button" class="btn btn-green" data-act="next">' +
          (dil.i === dil.list.length - 1 ? T({ fr: "Voir mon profil", en: "See my profile" }) : T(S.next)) + "</button></div>";
      }
      h += "</div>";
    } else {
      var pct = dil.pts / max;
      var msg = pct >= 0.84 ? T({ fr: "Un vrai modèle de leadership : vos choix incarnent les valeurs de l'Union.", en: "A true leadership model: your choices embody the Union's values." })
        : pct >= 0.5 ? T({ fr: "De bonnes bases ! Relisez les explications : les bons réflexes s'apprennent.", en: "Solid foundations! Reread the explanations: good reflexes can be learned." })
        : T({ fr: "Chaque situation est une occasion d'apprendre : rejouez pour progresser.", en: "Every situation is a chance to learn: play again to improve." });
      h = '<div class="xg-card xg-center"><h3>' + T({ fr: "Votre profil", en: "Your profile" }) + '</h3><p class="xg-big">' + dil.pts + " / " + max + "</p><p>" + msg + "</p>" +
        '<ul class="xg-recap">' + dil.log.map(function (l) { return "<li><span>" + W(T(l.value)) + '</span><span class="xg-dots p' + l.pts + '">' + ["○○", "●○", "●●"][l.pts] + "</span></li>"; }).join("") + "</ul>" +
        '<p class="xg-best">' + T(S.best) + " : <strong>" + (store.get("dilemma-best") || 0) + " / " + max + "</strong></p>" +
        '<button type="button" class="btn btn-green" data-act="start">' + T(S.replay) + "</button></div>";
    }
    dilEl.innerHTML = h;
  }
  if (dilEl) {
    dilEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b) return;
      var a = b.getAttribute("data-act");
      if (a === "start") {
        dil.list = shuffle(DILEMMAS).map(function (d) { return { value: d.value, s: d.s, o: shuffle(d.o) }; });
        dil.i = 0; dil.pts = 0; dil.pick = -1; dil.log = []; dil.phase = "play"; dilRender();
      } else if (a === "ans" && dil.pick < 0) {
        var k = parseInt(b.getAttribute("data-k"), 10), cur = dil.list[dil.i];
        dil.pick = k; dil.pts += cur.o[k].pts; dil.log.push({ value: cur.value, pts: cur.o[k].pts }); dilRender();
      } else if (a === "next") {
        if (dil.i < dil.list.length - 1) { dil.i++; dil.pick = -1; }
        else {
          dil.phase = "end";
          if (dil.pts > (store.get("dilemma-best") || 0)) store.set("dilemma-best", dil.pts);
        }
        dilRender();
      }
    });
    renderers.push(dilRender); dilRender();
  }

  /* ==========================================================
     3. MEMOIRE DES VALEURS
     ========================================================== */
  var PAIRS = [
    { id: "inclusion", core: 1, v: { fr: "Inclusion", en: "Inclusion" }, d: { fr: "Chaque jeune a sa place, sans distinction.", en: "Every young person has a place, without distinction." } },
    { id: "solidarite", core: 1, v: { fr: "Solidarité", en: "Solidarity" }, d: { fr: "L'entraide et le partage au cœur de nos actions.", en: "Mutual aid and sharing at the heart of our actions." } },
    { id: "excellence", core: 1, v: { fr: "Excellence", en: "Excellence" }, d: { fr: "La recherche constante de la qualité et du mérite.", en: "The constant pursuit of quality and merit." } },
    { id: "integrite", core: 1, v: { fr: "Intégrité", en: "Integrity" }, d: { fr: "La transparence et l'honnêteté dans tous nos engagements.", en: "Transparency and honesty in all our commitments." } },
    { id: "citoyennete", core: 1, v: { fr: "Citoyenneté", en: "Citizenship" }, d: { fr: "La participation active et responsable à la vie nationale.", en: "Active and responsible participation in national life." } },
    { id: "engagement", core: 1, v: { fr: "Engagement", en: "Commitment" }, d: { fr: "La détermination à agir pour le changement collectif.", en: "The determination to act for collective change." } },
    { id: "discipline", core: 0, v: { fr: "Discipline", en: "Discipline" }, d: { fr: "Rigueur et exemplarité dans l'exercice de chaque responsabilité.", en: "Rigor and exemplary conduct in every responsibility." } },
    { id: "transparence", core: 0, v: { fr: "Transparence", en: "Transparency" }, d: { fr: "Une gestion claire et honnête, redevable devant les membres.", en: "Clear and honest management, accountable to members." } },
    { id: "engcit", core: 0, v: { fr: "Engagement citoyen", en: "Civic commitment" }, d: { fr: "Une action guidée par l'intérêt général et le développement du Bénin.", en: "Action guided by the general interest and the development of Benin." } }
  ];
  var MEM_LEVELS = { 1: 4, 2: 6, 3: 9 };
  var mem = { phase: "menu", level: 1, cards: [], first: -1, lock: false, moves: 0, matched: 0, t0: 0, secs: 0, timer: null, stars: 0 };
  var memEl = document.getElementById("xg-memory");

  function memStart(level) {
    var core = PAIRS.filter(function (p) { return p.core; }), n = MEM_LEVELS[level];
    var chosen = level === 1 ? shuffle(core).slice(0, n) : PAIRS.slice(0, n);
    var cards = [];
    chosen.forEach(function (p) {
      cards.push({ id: p.id, kind: "v", t: p.v, open: false, done: false });
      cards.push({ id: p.id, kind: "d", t: p.d, open: false, done: false });
    });
    mem.cards = shuffle(cards); mem.level = level; mem.first = -1; mem.lock = false; mem.moves = 0; mem.matched = 0;
    mem.t0 = Date.now(); mem.secs = 0; mem.phase = "play";
    clearInterval(mem.timer);
    mem.timer = setInterval(function () {
      mem.secs = Math.floor((Date.now() - mem.t0) / 1000);
      var el = document.getElementById("mem-sec"); if (el) el.textContent = mem.secs + " s";
    }, 500);
    memRender();
  }
  function memFlip(i) {
    var c = mem.cards[i];
    if (mem.lock || c.open || c.done) return;
    c.open = true;
    if (mem.first < 0) { mem.first = i; memRender(); return; }
    var a = mem.cards[mem.first], b = c;
    mem.moves++;
    if (a.id === b.id && a.kind !== b.kind) {
      a.done = b.done = true; a.open = b.open = false; mem.first = -1; mem.matched++;
      if (mem.matched === MEM_LEVELS[mem.level]) memFinish();
      memRender();
    } else {
      mem.lock = true; memRender();
      setTimeout(function () { a.open = false; b.open = false; mem.first = -1; mem.lock = false; memRender(); }, 1200);
    }
  }
  function memFinish() {
    clearInterval(mem.timer);
    mem.secs = Math.floor((Date.now() - mem.t0) / 1000);
    var n = MEM_LEVELS[mem.level];
    mem.stars = mem.moves <= Math.ceil(n * 1.7) ? 3 : (mem.moves <= Math.ceil(n * 2.6) ? 2 : 1);
    var key = "memory-best-" + mem.level, prev = store.get(key);
    if (!prev || mem.moves < prev) store.set(key, mem.moves);
    mem.phase = "end";
  }
  function memRender() {
    if (!memEl) return;
    var h = "", lv;
    if (mem.phase === "menu") {
      h = '<div class="xg-card xg-center"><h3>' + T({ fr: "Associez chaque valeur à sa définition", en: "Match each value with its definition" }) + "</h3>" +
        '<ul class="xg-rules"><li>' + T({ fr: "Retournez deux cartes : un mot-valeur et sa définition officielle.", en: "Flip two cards: a value word and its official definition." }) + "</li>" +
        "<li>" + T({ fr: "Moins de coups et moins de temps = plus d'étoiles.", en: "Fewer moves and less time = more stars." }) + "</li>" +
        "<li>" + T({ fr: "Au niveau 3, les valeurs de leadership s'ajoutent : concentration maximale !", en: "At level 3, leadership values are added: maximum focus!" }) + "</li></ul>" +
        '<div class="xg-levels">';
      for (lv = 1; lv <= 3; lv++) {
        var bm = store.get("memory-best-" + lv);
        h += '<button type="button" class="btn btn-green" data-act="lvl" data-l="' + lv + '">' + T(S.level) + " " + lv + " · " + MEM_LEVELS[lv] + " " + T({ fr: "paires", en: "pairs" }) +
          (bm ? "<small>" + T({ fr: "record", en: "best" }) + " : " + bm + " " + T({ fr: "coups", en: "moves" }) + "</small>" : "") + "</button>";
      }
      h += "</div></div>";
    } else {
      h = '<div class="xg-card"><div class="xg-top"><span>' + T(S.level) + " " + mem.level + '</span><span>' + T({ fr: "Coups", en: "Moves" }) + " : " + mem.moves +
        '</span><span id="mem-sec">' + mem.secs + ' s</span><span>' + mem.matched + " / " + MEM_LEVELS[mem.level] + "</span></div>" +
        '<div class="xg-mem l' + mem.level + '">';
      mem.cards.forEach(function (c, i) {
        var show = c.open || c.done;
        h += '<button type="button" class="xg-mem-card' + (c.open ? " open" : "") + (c.done ? " done" : "") + (c.kind === "v" ? " is-value" : " is-def") + '" data-act="flip" data-i="' + i + '"' +
          (c.done ? " disabled" : "") + ' aria-label="' + (show ? esc(T(c.t)) : "?") + '">' +
          (show ? (c.kind === "v" ? W(T(c.t)) : esc(T(c.t))) : '<span class="xg-q-mark">?</span>') + "</button>";
      });
      h += "</div>";
      if (mem.phase === "end") {
        h += '<div class="xg-fb ok xg-center"><strong>' + T({ fr: "Bravo !", en: "Well done!" }) + " " + stars(mem.stars) + "</strong> " + mem.moves + " " + T({ fr: "coups", en: "moves" }) + " · " + mem.secs + " s" +
          '<div class="xg-actions"><button type="button" class="btn btn-green" data-act="lvl" data-l="' + mem.level + '">' + T(S.replay) + "</button>" +
          (mem.level < 3 ? '<button type="button" class="btn btn-yellow" data-act="lvl" data-l="' + (mem.level + 1) + '">' + T({ fr: "Niveau suivant", en: "Next level" }) + "</button>" : "") +
          '<button type="button" class="btn btn-outline" data-act="menu">' + T({ fr: "Menu", en: "Menu" }) + "</button></div></div>";
      } else {
        h += '<div class="xg-actions"><button type="button" class="btn btn-outline" data-act="menu">' + T({ fr: "Changer de niveau", en: "Change level" }) + "</button></div>";
      }
      h += "</div>";
    }
    memEl.innerHTML = h;
  }
  if (memEl) {
    memEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b) return;
      var a = b.getAttribute("data-act");
      if (a === "lvl") memStart(parseInt(b.getAttribute("data-l"), 10));
      else if (a === "flip") memFlip(parseInt(b.getAttribute("data-i"), 10));
      else if (a === "menu") { clearInterval(mem.timer); mem.phase = "menu"; memRender(); }
    });
    renderers.push(memRender); memRender();
  }

  /* ==========================================================
     4. BUDGET SOLIDAIRE
     ========================================================== */
  function A(id, fr, en, cost, f, i, c) { return { id: id, n: { fr: fr, en: en }, cost: cost, f: f, i: i, c: c }; }
  var ACTS = [
    A("formation", "Atelier de formation en leadership", "Leadership training workshop", 80, 3, 0, 1),
    A("numerique", "Initiation au numérique pour les jeunes", "Digital skills initiation for youth", 110, 3, 1, 0),
    A("mentorat", "Programme de mentorat", "Mentoring programme", 70, 2, 1, 1),
    A("transport", "Transport des jeunes ruraux", "Transport for rural youth", 90, 0, 3, 0),
    A("accessibilite", "Accessibilité (rampe, langue des signes)", "Accessibility (ramp, sign language)", 60, 0, 3, 1),
    A("salubrite", "Campagne de salubrité de quartier", "Neighbourhood clean-up drive", 50, 0, 1, 3),
    A("debat", "Débat citoyen avec les élus locaux", "Civic debate with local officials", 40, 1, 0, 3),
    A("cocktail", "Cérémonie officielle avec cocktail", "Official ceremony with cocktail", 120, 0, 0, 1),
    A("communication", "Communication et affiches", "Communication and posters", 30, 0, 1, 1),
    A("rapport", "Rapport financier public (obligatoire)", "Public financial report (mandatory)", 20, 0, 0, 1)
  ];
  var BUD = [
    { budget: 400, f: 5, i: 4, c: 5 },
    { budget: 360, f: 6, i: 5, c: 6 },
    { budget: 330, f: 6, i: 6, c: 6 }
  ];
  function budStats(ids) {
    var s = { cost: 0, f: 0, i: 0, c: 0 };
    ACTS.forEach(function (a) { if (ids[a.id]) { s.cost += a.cost; s.f += a.f; s.i += a.i; s.c += a.c; } });
    return s;
  }
  function budOptimal(lv) {
    var best = Infinity, n = ACTS.length, L = BUD[lv - 1];
    for (var m = 0; m < (1 << n); m++) {
      var ids = {}, k;
      for (k = 0; k < n; k++) if (m & (1 << k)) ids[ACTS[k].id] = true;
      if (!ids.rapport) continue;
      var s = budStats(ids);
      if (s.cost <= L.budget && s.f >= L.f && s.i >= L.i && s.c >= L.c && s.cost < best) best = s.cost;
    }
    return best;
  }
  var bud = { phase: "menu", level: 1, sel: {}, msg: null, hint: false, hintId: null, stars: 0 };
  var budEl = document.getElementById("xg-budget");
  function fmt(n) { return n + " 000 FCFA"; }

  function budRender() {
    if (!budEl) return;
    var h = "", lv, L;
    if (bud.phase === "menu") {
      h = '<div class="xg-card xg-center"><h3>' + T({ fr: "Pilotez la Journée de la jeunesse", en: "Run the Youth Day" }) + "</h3>" +
        '<ul class="xg-rules"><li>' + T({ fr: "Choisissez les actions à financer sans dépasser le budget.", en: "Choose which actions to fund without exceeding the budget." }) + "</li>" +
        "<li>" + T({ fr: "Chaque priorité (formation, inclusion, citoyenneté) doit atteindre son minimum.", en: "Each priority (training, inclusion, citizenship) must reach its minimum." }) + "</li>" +
        "<li>" + T({ fr: "Le rapport financier public est obligatoire : c'est la valeur d'intégrité.", en: "The public financial report is mandatory: that is the integrity value." }) + "</li>" +
        "<li>" + T({ fr: "Attention : certaines actions coûtent cher pour peu d'impact !", en: "Beware: some actions cost a lot for little impact!" }) + "</li></ul><div class=\"xg-levels\">";
      for (lv = 1; lv <= 3; lv++) {
        var bs = store.get("budget-best-" + lv);
        h += '<button type="button" class="btn btn-green" data-act="lvl" data-l="' + lv + '">' + T(S.level) + " " + lv + " · " + fmt(BUD[lv - 1].budget) +
          (bs ? "<small>" + stars(bs) + "</small>" : "") + "</button>";
      }
      h += "</div></div>";
    } else {
      L = BUD[bud.level - 1];
      var st = budStats(bud.sel), over = st.cost > L.budget;
      function meter(label, val, min) {
        var pct = Math.min(100, val / Math.max(min, val, 1) * 100), okc = val >= min;
        return '<div class="xg-meter"><div class="xg-meter-h"><span>' + label + "</span><span>" + val + " / " + min + '</span></div><div class="xg-bar"><i class="' + (okc ? "ok" : "") + '" style="width:' + (min ? Math.min(100, val / min * 100) : pct) + '%"></i></div></div>';
      }
      h = '<div class="xg-card"><div class="xg-top"><span>' + T(S.level) + " " + bud.level + "</span><span>" + T({ fr: "Budget", en: "Budget" }) + " : " + fmt(L.budget) + "</span></div>" +
        '<div class="xg-summary"><div class="xg-meter"><div class="xg-meter-h"><span>' + T({ fr: "Dépenses", en: "Spending" }) + '</span><span class="' + (over ? "over" : "") + '">' + fmt(st.cost) + ' / ' + fmt(L.budget) +
        '</span></div><div class="xg-bar"><i class="' + (over ? "bad" : "ok") + '" style="width:' + Math.min(100, st.cost / L.budget * 100) + '%"></i></div></div>' +
        meter(T({ fr: "Formation", en: "Training" }), st.f, L.f) + meter(T({ fr: "Inclusion", en: "Inclusion" }), st.i, L.i) + meter(T({ fr: "Citoyenneté", en: "Citizenship" }), st.c, L.c) + "</div>" +
        '<div class="xg-acts">';
      ACTS.forEach(function (a) {
        var on = !!bud.sel[a.id], isHint = bud.hintId === a.id;
        h += '<button type="button" class="xg-act' + (on ? " on" : "") + (isHint ? " hint" : "") + '" data-act="toggle" data-id="' + a.id + '" aria-pressed="' + on + '">' +
          '<span class="xg-act-n">' + esc(T(a.n)) + '</span><span class="xg-act-c">' + fmt(a.cost) + '</span><span class="xg-act-e"><b>F ' + a.f + "</b><b>I " + a.i + "</b><b>C " + a.c + "</b></span></button>";
      });
      h += "</div>";
      if (bud.msg) h += '<div class="xg-fb ' + bud.msg.cls + '">' + bud.msg.html + "</div>";
      h += '<div class="xg-actions"><button type="button" class="btn btn-green" data-act="validate">' + T({ fr: "Valider le plan", en: "Validate the plan" }) + "</button>" +
        '<button type="button" class="btn btn-yellow" data-act="hint"' + (bud.hint ? " disabled" : "") + ">" + T(S.hint) + "</button>" +
        '<button type="button" class="btn btn-outline" data-act="menu">' + T({ fr: "Changer de niveau", en: "Change level" }) + "</button></div>";
      h += '<p class="xg-legend">F = ' + T({ fr: "Formation", en: "Training" }) + " · I = " + T({ fr: "Inclusion", en: "Inclusion" }) + " · C = " + T({ fr: "Citoyenneté", en: "Citizenship" }) + "</p></div>";
    }
    budEl.innerHTML = h;
  }
  function budValidate() {
    var L = BUD[bud.level - 1], st = budStats(bud.sel), problems = [];
    if (!bud.sel.rapport) problems.push(T({ fr: "Le rapport financier public est obligatoire (intégrité).", en: "The public financial report is mandatory (integrity)." }));
    if (st.cost > L.budget) problems.push(T({ fr: "Budget dépassé de ", en: "Budget exceeded by " }) + fmt(st.cost - L.budget) + ".");
    if (st.f < L.f) problems.push(T({ fr: "Priorité Formation insuffisante (", en: "Training priority too low (" }) + st.f + "/" + L.f + ").");
    if (st.i < L.i) problems.push(T({ fr: "Priorité Inclusion insuffisante (", en: "Inclusion priority too low (" }) + st.i + "/" + L.i + ").");
    if (st.c < L.c) problems.push(T({ fr: "Priorité Citoyenneté insuffisante (", en: "Citizenship priority too low (" }) + st.c + "/" + L.c + ").");
    if (problems.length) {
      bud.msg = { cls: "ko", html: "<strong>" + T({ fr: "Plan refusé", en: "Plan rejected" }) + "</strong><ul>" + problems.map(function (p) { return "<li>" + p + "</li>"; }).join("") + "</ul>" };
    } else {
      var opt = budOptimal(bud.level), gap = st.cost - opt;
      var s = gap <= 20 ? 3 : (gap <= 50 ? 2 : 1);
      if (bud.hint) s = Math.max(1, s - 1);
      var key = "budget-best-" + bud.level;
      if (s > (store.get(key) || 0)) store.set(key, s);
      bud.msg = { cls: "ok", html: "<strong>" + T({ fr: "Plan validé !", en: "Plan approved!" }) + " " + stars(s) + "</strong> " +
        T({ fr: "Coût : ", en: "Cost: " }) + fmt(st.cost) + " — " + (gap <= 20
          ? T({ fr: "un plan très efficace : l'argent de l'Union est bien employé.", en: "a very efficient plan: the Union's money is well spent." })
          : T({ fr: "il existait un plan moins coûteux : cherchez encore pour décrocher 3 étoiles.", en: "a cheaper plan existed: keep searching to earn 3 stars." })) +
        (bud.level < 3 ? '<div class="xg-actions"><button type="button" class="btn btn-yellow" data-act="lvl" data-l="' + (bud.level + 1) + '">' + T({ fr: "Niveau suivant", en: "Next level" }) + "</button></div>" : "") };
    }
    budRender();
  }
  if (budEl) {
    budEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b) return;
      var a = b.getAttribute("data-act");
      if (a === "lvl") { bud.level = parseInt(b.getAttribute("data-l"), 10); bud.sel = {}; bud.msg = null; bud.hint = false; bud.hintId = null; bud.phase = "play"; budRender(); }
      else if (a === "menu") { bud.phase = "menu"; budRender(); }
      else if (a === "toggle") { var id = b.getAttribute("data-id"); bud.sel[id] = !bud.sel[id]; bud.msg = null; budRender(); }
      else if (a === "validate") budValidate();
      else if (a === "hint") {
        bud.hint = true; bud.hintId = "cocktail";
        bud.msg = { cls: "mid", html: "<strong>" + T(S.hint) + " :</strong> " + T({ fr: "une action coûte très cher pour un impact quasi nul sur les trois priorités. Elle est surlignée.", en: "one action costs a lot for almost no impact on the three priorities. It is highlighted." }) };
        budRender();
      }
    });
    renderers.push(budRender); budRender();
  }

  /* ==========================================================
     5. CODE SECRET
     ========================================================== */
  var CODES = [
    { lvl: 1, shift: 3, p: { fr: "LA JEUNESSE EST L'AVENIR DU BENIN", en: "YOUTH IS THE FUTURE OF BENIN" } },
    { lvl: 1, shift: 5, p: { fr: "ENSEMBLE POUR UN BENIN SOLIDAIRE", en: "TOGETHER FOR A SUPPORTIVE BENIN" } },
    { lvl: 2, shift: 7, p: { fr: "LA TRANSPARENCE GUIDE NOS ACTIONS", en: "TRANSPARENCY GUIDES OUR ACTIONS" } },
    { lvl: 2, shift: 11, p: { fr: "CHAQUE JEUNE A SA PLACE", en: "EVERY YOUNG PERSON HAS A PLACE" } },
    { lvl: 3, shift: 0, p: { fr: "L'INTEGRITE EST UNE FORCE", en: "INTEGRITY IS A STRENGTH" } },
    { lvl: 3, shift: 0, p: { fr: "AGIR POUR LE CHANGEMENT COLLECTIF", en: "ACTING FOR COLLECTIVE CHANGE" } }
  ];
  var ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  function caesar(s, n) {
    return s.replace(/[A-Z]/g, function (ch) { return ALPHA[(ALPHA.indexOf(ch) + n) % 26]; });
  }
  function atbash(s) {
    return s.replace(/[A-Z]/g, function (ch) { return ALPHA[25 - ALPHA.indexOf(ch)]; });
  }
  function enc(puz, text) { return puz.lvl === 3 ? atbash(text) : caesar(text, puz.shift); }
  function norm(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z]/g, ""); }

  var code = { phase: "intro", i: 0, score: 0, hint: false, msg: null, solved: false, text: "" };
  var codeEl = document.getElementById("xg-code");

  function codeRender() {
    if (!codeEl) return;
    var max = CODES.length * 3, h = "", best = store.get("code-best");
    if (code.phase === "intro") {
      h = '<div class="xg-card xg-center"><h3>' + T({ fr: "Déchiffrez les messages de l'Union", en: "Decode the Union's messages" }) + "</h3>" +
        '<ul class="xg-rules"><li>' + T({ fr: "6 messages codés, du plus simple au plus difficile.", en: "6 coded messages, from easiest to hardest." }) + "</li>" +
        "<li>" + T({ fr: "Niveau 1 : chaque lettre est décalée d'un nombre connu.", en: "Level 1: each letter is shifted by a known number." }) + "</li>" +
        "<li>" + T({ fr: "Niveau 2 : le décalage est caché, mais un mot connu vous met sur la piste.", en: "Level 2: the shift is hidden, but a known word gives you a lead." }) + "</li>" +
        "<li>" + T({ fr: "Niveau 3 : le code est différent… à vous de le découvrir grâce au mot-indice.", en: "Level 3: the code is different… find it using the clue word." }) + "</li>" +
        "<li>" + T({ fr: "3 points sans indice, 1 point avec indice.", en: "3 points without a hint, 1 point with a hint." }) + "</li></ul>" +
        (best ? '<p class="xg-best">' + T(S.best) + " : <strong>" + best + " / " + max + "</strong></p>" : "") +
        '<button type="button" class="btn btn-green" data-act="start">' + T(S.start) + "</button></div>";
    } else if (code.phase === "play") {
      var puz = CODES[code.i], plain = T(puz.p), coded = enc(puz, plain), clue = "UNJED";
      h = '<div class="xg-card"><div class="xg-top"><span>' + T({ fr: "Message", en: "Message" }) + " " + (code.i + 1) + " / " + CODES.length + '</span><span class="xg-badge lvl' + puz.lvl + '">' + T(S.level) + " " + puz.lvl +
        '</span><span class="xg-score">' + T(S.score) + " : " + code.score + "</span></div>";
      if (puz.lvl === 1) {
        h += '<p class="xg-story">' + T({ fr: "Chaque lettre a été décalée de ", en: "Each letter was shifted by " }) + "<strong>" + puz.shift + "</strong> " +
          T({ fr: "rang(s) dans l'alphabet. Aidez-vous du tableau :", en: "place(s) in the alphabet. Use the table to help:" }) + "</p>" +
          '<div class="xg-alpha"><div>' + ALPHA.split("").map(function (l) { return "<b>" + l + "</b>"; }).join("") + "</div><div>" +
          ALPHA.split("").map(function (l) { return "<i>" + caesar(l, puz.shift) + "</i>"; }).join("") + "</div></div>" +
          '<p class="xg-legend">' + T({ fr: "Ligne du haut = lettre réelle · ligne du bas = lettre codée", en: "Top row = real letter · bottom row = coded letter" }) + "</p>";
      } else if (puz.lvl === 2) {
        h += '<p class="xg-story">' + T({ fr: "Les lettres ont été décalées d'un nombre secret. Indice : le mot ", en: "The letters were shifted by a secret number. Clue: the word " }) + W(clue) +
          T({ fr: " est devenu ", en: " became " }) + W(enc(puz, clue)) + ".</p>";
      } else {
        h += '<p class="xg-story">' + T({ fr: "Ici, le code est différent. Indice : le mot ", en: "Here, the code is different. Clue: the word " }) + W(clue) +
          T({ fr: " est devenu ", en: " became " }) + W(enc(puz, clue)) + ".</p>";
      }
      h += '<div class="xg-coded gw">' + esc(coded) + "</div>";
      if (code.solved) {
        h += '<p class="xg-fb ok"><strong>' + T({ fr: "Bravo !", en: "Well done!" }) + " +" + (code.hint ? 1 : 3) + "</strong> " + T({ fr: "Message : ", en: "Message: " }) + W(plain) + "</p>" +
          '<div class="xg-actions"><button type="button" class="btn btn-green" data-act="next">' + (code.i === CODES.length - 1 ? T({ fr: "Voir mon résultat", en: "See my result" }) : T(S.next)) + "</button></div>";
      } else {
        h += '<input type="text" class="xg-input gw" id="code-input" autocomplete="off" autocapitalize="characters" spellcheck="false" value="' + esc(code.text) + '" placeholder="' + T({ fr: "Votre réponse…", en: "Your answer…" }) + '" />';
        if (code.hint) h += '<p class="xg-fb mid"><strong>' + T(S.hint) + " :</strong> " + T({ fr: "le premier mot est ", en: "the first word is " }) + W(plain.split(" ")[0]) + "</p>";
        if (code.msg) h += '<p class="xg-fb ko">' + code.msg + "</p>";
        h += '<div class="xg-actions"><button type="button" class="btn btn-green" data-act="check">' + T(S.check) + '</button>' +
          '<button type="button" class="btn btn-yellow" data-act="hint"' + (code.hint ? " disabled" : "") + ">" + T(S.hint) + "</button></div>";
      }
      h += "</div>";
    } else {
      h = '<div class="xg-card xg-center"><h3>' + T({ fr: "Tous les messages déchiffrés !", en: "All messages decoded!" }) + '</h3><p class="xg-big">' + code.score + " / " + max + "</p>" +
        "<p>" + (code.score >= 15 ? T({ fr: "Cryptologue de l'Union : excellent !", en: "Union cryptologist: excellent!" }) : T({ fr: "Beau travail ! Rejouez pour viser le score maximal.", en: "Nice work! Play again to aim for the top score." })) + "</p>" +
        '<p class="xg-best">' + T(S.best) + " : <strong>" + (store.get("code-best") || 0) + " / " + max + "</strong></p>" +
        '<button type="button" class="btn btn-green" data-act="start">' + T(S.replay) + "</button></div>";
    }
    codeEl.innerHTML = h;
  }
  function codeCheck() {
    var input = document.getElementById("code-input");
    code.text = input ? input.value : code.text;
    var puz = CODES[code.i];
    if (norm(code.text) === norm(T(puz.p))) {
      code.solved = true; code.msg = null; code.score += code.hint ? 1 : 3;
    } else {
      code.msg = T({ fr: "Ce n'est pas encore ça. Relisez l'indice et réessayez.", en: "Not quite yet. Reread the clue and try again." });
    }
    codeRender();
  }
  if (codeEl) {
    codeEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b) return;
      var a = b.getAttribute("data-act");
      if (a === "start") { code.i = 0; code.score = 0; code.hint = false; code.msg = null; code.solved = false; code.text = ""; code.phase = "play"; codeRender(); }
      else if (a === "check") codeCheck();
      else if (a === "hint") { var inp = document.getElementById("code-input"); if (inp) code.text = inp.value; code.hint = true; codeRender(); }
      else if (a === "next") {
        if (code.i < CODES.length - 1) { code.i++; code.hint = false; code.msg = null; code.solved = false; code.text = ""; }
        else {
          code.phase = "end";
          if (code.score > (store.get("code-best") || 0)) store.set("code-best", code.score);
        }
        codeRender();
      }
    });
    codeEl.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.id === "code-input") { e.preventDefault(); codeCheck(); } });
    renderers.push(codeRender); codeRender();
  }

  /* Données exposées pour les tests automatiques */
  window.UNJED_GAMES = { QUIZ: QUIZ, DILEMMAS: DILEMMAS, PAIRS: PAIRS, ACTS: ACTS, BUD: BUD, CODES: CODES, enc: enc, budOptimal: budOptimal, mem: mem };
})();
