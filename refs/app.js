/* Refs · Referências Criativas. Front-end estático; o back-end é o vitor-api (Cloudflare): Claude lê o briefing
   e os bancos grátis (Pexels, Unsplash, Openverse) trazem as imagens, sempre com crédito ao autor. */
(function () {
  "use strict";
  var D = document, W = window, API = (W.VG_API || "").replace(/\/$/, "");
  function $(s, c) { return (c || D).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------------------------------------------------------------- textos */
  var I = {
    pt: { "nav.how": "Como funciona", "nav.port": "Portfólio do Vitor ↗", "hero.kicker": "Briefing → referências · grátis", "hero.t1": "Do briefing à", "hero.t2": "referência certa.",
      "hero.sub": "Cole qualquer briefing. A IA lê como um diretor de arte, traz de 5 a 10 referências visuais com o racional de cada uma, e você vota até chegar no que tem na cabeça.",
      "v.yes": "É isso", "v.no": "Não é isso", "off.t": "Em ativação.", "off.d": "A leitura por IA liga assim que o back-end for publicado. Enquanto isso, o atalho para Pinterest, Behance e Savee já funciona.",
      "b.label": "Briefing", "b.ph": "Cole o briefing do jeito que chegou: marca, objetivo, público, tom, formato, prazo…", "b.ex": "Testar com um exemplo:", "b.fmt": "Formato (opcional)", "b.n": "Quantas referências", "b.go": "Gerar referências",
      "l.1": "Lendo o briefing", "l.2": "Traduzindo em direção visual", "l.3": "Buscando nos bancos de imagem", "l.4": "Montando o painel",
      "d.read": "O que o briefing pede", "d.dir": "Direção visual", "d.pal": "Paleta sugerida · toque para copiar", "d.kw": "Palavras-chave", "d.more": "Continuar a busca em",
      "t.yes": "é isso", "t.no": "não é isso", "t.refine": "Refinar", "t.more": "Mais referências", "t.copy": "Copiar painel",
      "a.k": "Refinando ·", "a.n": "pergunta {n}", "a.skip": "Tanto faz", "a.close": "Fechar",
      "h.title": "Como funciona", "h.1t": "Cole o briefing", "h.1d": "Post, campanha, embalagem, OOH, identidade, vídeo: qualquer formato, do jeito que chegou.", "h.2t": "Vote", "h.2d": "Marque “é isso” ou “não é isso”. Cada voto ensina a próxima rodada.", "h.3t": "Refine", "h.3d": "Errou duas vezes? Ele faz perguntas rápidas, estilo Akinator, e volta mais perto do que você quer.",
      "ft.by": "Um projeto de", "ft.note": "Imagens de Pexels, Unsplash e Openverse, sempre com crédito ao autor. Leitura do briefing por IA (Claude). O briefing não fica guardado no servidor.",
      "f": ["Post", "Carrossel", "Reels/vídeo", "Campanha", "OOH", "Embalagem", "Identidade visual", "Site/app", "Evento"],
      "ex": [["Café gelado", "Lançamento de um café gelado para jovens de 18 a 25 anos no verão. Tom divertido e cores vivas, carrossel no Instagram."], ["Clínica", "Rebranding de uma clínica de fisioterapia: transmitir cuidado, movimento e confiança, sem parecer hospital."], ["Tênis de corrida", "Campanha de OOH para um tênis de corrida urbana, à noite, com energia, velocidade e contraste."]],
      "e.brief": "Escreva um pouco mais sobre o briefing.", "e.off": "A leitura por IA ainda está em ativação. Enquanto isso, busque direto:", "e.rate": "Muitas buscas por hoje. Tente de novo amanhã.", "e.ai": "A IA não conseguiu ler esse briefing agora. Tente de novo.", "e.net": "Não consegui falar com o servidor. Tente de novo.",
      "cr": "Foto de {a} · {s}", "src": "Abrir na fonte ↗", "copied": "Painel copiado", "hex": "Cor {c} copiada", "empty": "Nenhuma imagem encontrada nessa rodada. Tente “Mais referências”.", "new": "nova", "copyH": "Referências para: {b}", "restored": "Painel anterior restaurado", "clear": "Novo briefing" },
    en: { "nav.how": "How it works", "nav.port": "Vitor's portfolio ↗", "hero.kicker": "Brief → references · free", "hero.t1": "From brief to the", "hero.t2": "right reference.",
      "hero.sub": "Paste any brief. The AI reads it like an art director, brings 5 to 10 visual references with the rationale for each, and you vote until it matches what's in your head.",
      "v.yes": "This is it", "v.no": "Not this", "off.t": "Going live soon.", "off.d": "AI reading turns on as soon as the back end is published. Meanwhile, the Pinterest, Behance and Savee shortcuts already work.",
      "b.label": "Brief", "b.ph": "Paste the brief as it came in: brand, goal, audience, tone, format, deadline…", "b.ex": "Try an example:", "b.fmt": "Format (optional)", "b.n": "How many references", "b.go": "Generate references",
      "l.1": "Reading the brief", "l.2": "Turning it into a visual direction", "l.3": "Searching image libraries", "l.4": "Building the board",
      "d.read": "What the brief asks for", "d.dir": "Visual direction", "d.pal": "Suggested palette · tap to copy", "d.kw": "Keywords", "d.more": "Keep searching on",
      "t.yes": "this is it", "t.no": "not this", "t.refine": "Refine", "t.more": "More references", "t.copy": "Copy board",
      "a.k": "Refining ·", "a.n": "question {n}", "a.skip": "Either way", "a.close": "Close",
      "h.title": "How it works", "h.1t": "Paste the brief", "h.1d": "Post, campaign, packaging, OOH, identity, video: any format, exactly as it came in.", "h.2t": "Vote", "h.2d": "Mark “this is it” or “not this”. Every vote teaches the next round.", "h.3t": "Refine", "h.3d": "Missed twice? It asks quick Akinator-style questions and comes back closer to what you want.",
      "ft.by": "A project by", "ft.note": "Images from Pexels, Unsplash and Openverse, always credited. Brief reading by AI (Claude). Your brief isn't stored on the server.",
      "f": ["Post", "Carousel", "Reels/video", "Campaign", "OOH", "Packaging", "Brand identity", "Website/app", "Event"],
      "ex": [["Iced coffee", "Launch of an iced coffee for 18 to 25 year olds in summer. Playful tone, bright colors, Instagram carousel."], ["Clinic", "Rebrand of a physiotherapy clinic: convey care, movement and trust without looking like a hospital."], ["Running shoe", "OOH campaign for an urban running shoe, at night, with energy, speed and contrast."]],
      "e.brief": "Write a bit more about the brief.", "e.off": "AI reading is still going live. Meanwhile, search directly:", "e.rate": "Too many searches today. Try again tomorrow.", "e.ai": "The AI couldn't read this brief right now. Try again.", "e.net": "Couldn't reach the server. Try again.",
      "cr": "Photo by {a} · {s}", "src": "Open source ↗", "copied": "Board copied", "hex": "Color {c} copied", "empty": "No images found this round. Try “More references”.", "new": "new", "copyH": "References for: {b}", "restored": "Previous board restored", "clear": "New brief" },
    es: { "nav.how": "Cómo funciona", "nav.port": "Portafolio de Vitor ↗", "hero.kicker": "Brief → referencias · gratis", "hero.t1": "Del brief a la", "hero.t2": "referencia justa.",
      "hero.sub": "Pega cualquier brief. La IA lo lee como un director de arte, trae de 5 a 10 referencias visuales con el racional de cada una, y tú votas hasta llegar a lo que tienes en la cabeza.",
      "v.yes": "Es esto", "v.no": "No es esto", "off.t": "En activación.", "off.d": "La lectura con IA se enciende en cuanto se publique el back-end. Mientras tanto, los atajos a Pinterest, Behance y Savee ya funcionan.",
      "b.label": "Brief", "b.ph": "Pega el brief tal como llegó: marca, objetivo, público, tono, formato, plazo…", "b.ex": "Probar con un ejemplo:", "b.fmt": "Formato (opcional)", "b.n": "Cuántas referencias", "b.go": "Generar referencias",
      "l.1": "Leyendo el brief", "l.2": "Traduciéndolo en dirección visual", "l.3": "Buscando en los bancos de imágenes", "l.4": "Armando el panel",
      "d.read": "Lo que pide el brief", "d.dir": "Dirección visual", "d.pal": "Paleta sugerida · toca para copiar", "d.kw": "Palabras clave", "d.more": "Seguir buscando en",
      "t.yes": "es esto", "t.no": "no es esto", "t.refine": "Refinar", "t.more": "Más referencias", "t.copy": "Copiar panel",
      "a.k": "Refinando ·", "a.n": "pregunta {n}", "a.skip": "Me da igual", "a.close": "Cerrar",
      "h.title": "Cómo funciona", "h.1t": "Pega el brief", "h.1d": "Post, campaña, packaging, OOH, identidad, video: cualquier formato, tal como llegó.", "h.2t": "Vota", "h.2d": "Marca “es esto” o “no es esto”. Cada voto enseña a la siguiente ronda.", "h.3t": "Refina", "h.3d": "¿Falló dos veces? Hace preguntas rápidas, estilo Akinator, y vuelve más cerca de lo que buscas.",
      "ft.by": "Un proyecto de", "ft.note": "Imágenes de Pexels, Unsplash y Openverse, siempre con crédito al autor. Lectura del brief con IA (Claude). El brief no se guarda en el servidor.",
      "f": ["Post", "Carrusel", "Reels/video", "Campaña", "OOH", "Packaging", "Identidad visual", "Web/app", "Evento"],
      "ex": [["Café helado", "Lanzamiento de un café helado para jóvenes de 18 a 25 años en verano. Tono divertido, colores vivos, carrusel en Instagram."], ["Clínica", "Rebranding de una clínica de fisioterapia: transmitir cuidado, movimiento y confianza, sin parecer un hospital."], ["Zapatilla", "Campaña de OOH para una zapatilla de running urbano, de noche, con energía, velocidad y contraste."]],
      "e.brief": "Escribe un poco más sobre el brief.", "e.off": "La lectura con IA aún está en activación. Mientras tanto, busca directo:", "e.rate": "Demasiadas búsquedas por hoy. Prueba mañana.", "e.ai": "La IA no pudo leer este brief ahora. Inténtalo de nuevo.", "e.net": "No pude conectar con el servidor. Inténtalo de nuevo.",
      "cr": "Foto de {a} · {s}", "src": "Abrir en la fuente ↗", "copied": "Panel copiado", "hex": "Color {c} copiado", "empty": "No se encontraron imágenes en esta ronda. Prueba “Más referencias”.", "new": "nueva", "copyH": "Referencias para: {b}", "restored": "Panel anterior restaurado", "clear": "Nuevo brief" },
    it: { "nav.how": "Come funziona", "nav.port": "Portfolio di Vitor ↗", "hero.kicker": "Brief → riferimenti · gratis", "hero.t1": "Dal brief al", "hero.t2": "riferimento giusto.",
      "hero.sub": "Incolla qualsiasi brief. L'IA lo legge come un art director, porta da 5 a 10 riferimenti visivi con il razionale di ciascuno, e tu voti finché non arrivi a quello che hai in testa.",
      "v.yes": "È questo", "v.no": "Non è questo", "off.t": "In attivazione.", "off.d": "La lettura con IA si accende appena il back-end viene pubblicato. Intanto le scorciatoie per Pinterest, Behance e Savee funzionano già.",
      "b.label": "Brief", "b.ph": "Incolla il brief così com'è arrivato: brand, obiettivo, target, tono, formato, scadenza…", "b.ex": "Prova con un esempio:", "b.fmt": "Formato (facoltativo)", "b.n": "Quanti riferimenti", "b.go": "Genera riferimenti",
      "l.1": "Leggo il brief", "l.2": "Lo traduco in direzione visiva", "l.3": "Cerco nelle banche immagini", "l.4": "Compongo la board",
      "d.read": "Cosa chiede il brief", "d.dir": "Direzione visiva", "d.pal": "Palette suggerita · tocca per copiare", "d.kw": "Parole chiave", "d.more": "Continua a cercare su",
      "t.yes": "è questo", "t.no": "non è questo", "t.refine": "Affina", "t.more": "Altri riferimenti", "t.copy": "Copia la board",
      "a.k": "Affino ·", "a.n": "domanda {n}", "a.skip": "Indifferente", "a.close": "Chiudi",
      "h.title": "Come funziona", "h.1t": "Incolla il brief", "h.1d": "Post, campagna, packaging, OOH, identità, video: qualsiasi formato, così com'è arrivato.", "h.2t": "Vota", "h.2d": "Segna “è questo” o “non è questo”. Ogni voto insegna al giro successivo.", "h.3t": "Affina", "h.3d": "Ha sbagliato due volte? Fa domande veloci, stile Akinator, e torna più vicino a ciò che vuoi.",
      "ft.by": "Un progetto di", "ft.note": "Immagini da Pexels, Unsplash e Openverse, sempre con credito all'autore. Lettura del brief con IA (Claude). Il brief non viene salvato sul server.",
      "f": ["Post", "Carosello", "Reels/video", "Campagna", "OOH", "Packaging", "Identità visiva", "Sito/app", "Evento"],
      "ex": [["Caffè freddo", "Lancio di un caffè freddo per ragazzi dai 18 ai 25 anni in estate. Tono giocoso, colori vivaci, carosello su Instagram."], ["Clinica", "Rebranding di una clinica di fisioterapia: trasmettere cura, movimento e fiducia, senza sembrare un ospedale."], ["Scarpa da corsa", "Campagna OOH per una scarpa da running urbano, di notte, con energia, velocità e contrasto."]],
      "e.brief": "Scrivi qualcosa in più sul brief.", "e.off": "La lettura con IA è ancora in attivazione. Intanto cerca direttamente:", "e.rate": "Troppe ricerche per oggi. Riprova domani.", "e.ai": "L'IA non è riuscita a leggere questo brief ora. Riprova.", "e.net": "Non riesco a contattare il server. Riprova.",
      "cr": "Foto di {a} · {s}", "src": "Apri la fonte ↗", "copied": "Board copiata", "hex": "Colore {c} copiato", "empty": "Nessuna immagine trovata in questo giro. Prova “Altri riferimenti”.", "new": "nuovo", "copyH": "Riferimenti per: {b}", "restored": "Board precedente ripristinata", "clear": "Nuovo brief" },
    fr: { "nav.how": "Comment ça marche", "nav.port": "Portfolio de Vitor ↗", "hero.kicker": "Brief → références · gratuit", "hero.t1": "Du brief à la", "hero.t2": "bonne référence.",
      "hero.sub": "Collez n'importe quel brief. L'IA le lit comme un directeur artistique, propose 5 à 10 références visuelles avec le rationnel de chacune, et vous votez jusqu'à retrouver ce que vous avez en tête.",
      "v.yes": "C'est ça", "v.no": "Pas ça", "off.t": "Mise en service imminente.", "off.d": "La lecture par IA démarre dès que le back-end est publié. En attendant, les raccourcis vers Pinterest, Behance et Savee fonctionnent déjà.",
      "b.label": "Brief", "b.ph": "Collez le brief tel quel : marque, objectif, cible, ton, format, délai…", "b.ex": "Essayer un exemple :", "b.fmt": "Format (facultatif)", "b.n": "Combien de références", "b.go": "Générer les références",
      "l.1": "Lecture du brief", "l.2": "Traduction en direction visuelle", "l.3": "Recherche dans les banques d'images", "l.4": "Montage du board",
      "d.read": "Ce que demande le brief", "d.dir": "Direction visuelle", "d.pal": "Palette suggérée · touchez pour copier", "d.kw": "Mots-clés", "d.more": "Continuer la recherche sur",
      "t.yes": "c'est ça", "t.no": "pas ça", "t.refine": "Affiner", "t.more": "Plus de références", "t.copy": "Copier le board",
      "a.k": "J'affine ·", "a.n": "question {n}", "a.skip": "Peu importe", "a.close": "Fermer",
      "h.title": "Comment ça marche", "h.1t": "Collez le brief", "h.1d": "Post, campagne, packaging, OOH, identité, vidéo : n'importe quel format, tel qu'il est arrivé.", "h.2t": "Votez", "h.2d": "Marquez « c'est ça » ou « pas ça ». Chaque vote guide le tour suivant.", "h.3t": "Affinez", "h.3d": "Deux ratés ? Il pose des questions rapides, façon Akinator, et revient plus près de ce que vous voulez.",
      "ft.by": "Un projet de", "ft.note": "Images de Pexels, Unsplash et Openverse, toujours créditées. Lecture du brief par IA (Claude). Le brief n'est pas conservé sur le serveur.",
      "f": ["Post", "Carrousel", "Reels/vidéo", "Campagne", "OOH", "Packaging", "Identité visuelle", "Site/app", "Événement"],
      "ex": [["Café glacé", "Lancement d'un café glacé pour les 18-25 ans en été. Ton ludique, couleurs vives, carrousel Instagram."], ["Clinique", "Rebranding d'une clinique de kinésithérapie : transmettre soin, mouvement et confiance, sans faire hôpital."], ["Running", "Campagne OOH pour une chaussure de running urbain, de nuit, avec énergie, vitesse et contraste."]],
      "e.brief": "Écrivez un peu plus sur le brief.", "e.off": "La lecture par IA est encore en cours d'activation. En attendant, cherchez directement :", "e.rate": "Trop de recherches aujourd'hui. Réessayez demain.", "e.ai": "L'IA n'a pas pu lire ce brief pour l'instant. Réessayez.", "e.net": "Impossible de joindre le serveur. Réessayez.",
      "cr": "Photo de {a} · {s}", "src": "Voir la source ↗", "copied": "Board copié", "hex": "Couleur {c} copiée", "empty": "Aucune image trouvée cette fois. Essayez « Plus de références ».", "new": "nouveau", "copyH": "Références pour : {b}", "restored": "Board précédent restauré", "clear": "Nouveau brief" }
  };
  var lang = (function () { var q = (location.search.match(/[?&]lang=(pt|en|es|it|fr)/) || [])[1]; if (q) return q; var s = store("vg-lang"); if (s && I[s]) return s; var n = (navigator.language || "pt").slice(0, 2); return I[n] ? n : "pt"; })();
  function T(k, o) { var s = (I[lang] && I[lang][k]) || I.pt[k] || k; if (o && typeof s === "string") Object.keys(o).forEach(function (x) { s = s.split("{" + x + "}").join(o[x]); }); return s; }

  /* ---------------------------------------------------------------- estado */
  var S = { fmts: [], n: 8, plan: null, refs: [], answers: [], seen: [], noSinceAsk: 0, asked: 0, busy: false };
  var live = null; /* null: ainda não sei; true/false: a IA está no ar? */

  function applyLang() {
    D.documentElement.lang = { pt: "pt-BR", en: "en", es: "es", it: "it", fr: "fr" }[lang];
    $$("[data-t]").forEach(function (n) { n.textContent = T(n.getAttribute("data-t")); });
    $$("[data-tp]").forEach(function (n) { n.placeholder = T(n.getAttribute("data-tp")); });
    $$("[data-ta]").forEach(function (n) { n.setAttribute("aria-label", T(n.getAttribute("data-ta"))); });
    $$(".lang button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-l") === lang); });
    D.title = "Refs · " + T("hero.t1") + " " + T("hero.t2");
    $("#fmts").innerHTML = T("f").map(function (f, i) { return '<button type="button" class="chip' + (S.fmts.indexOf(i) > -1 ? " on" : "") + '" data-f="' + i + '">' + esc(f) + "</button>"; }).join("");
    $("#exs").innerHTML = T("ex").map(function (e, i) { return '<button type="button" data-ex="' + i + '">' + esc(e[0]) + "</button>"; }).join("");
    if (S.plan) { drawDir(); drawGrid(false); tally(); }
  }
  $$(".lang button").forEach(function (b) { b.addEventListener("click", function () { lang = b.getAttribute("data-l"); store("vg-lang", lang); applyLang(); }); });

  /* ---------------------------------------------------------------- briefing */
  var bf = $("#bf");
  function cnt() { $("#cnt").textContent = bf.value.length + "/2400"; }
  bf.addEventListener("input", cnt);
  $("#exs").addEventListener("click", function (e) { var b = e.target.closest("[data-ex]"); if (!b) return; bf.value = T("ex")[+b.getAttribute("data-ex")][1]; cnt(); bf.focus(); });
  $("#fmts").addEventListener("click", function (e) { var b = e.target.closest("[data-f]"); if (!b) return; var i = +b.getAttribute("data-f"), k = S.fmts.indexOf(i); if (k > -1) S.fmts.splice(k, 1); else S.fmts.push(i); b.classList.toggle("on"); });
  $("#nseg").addEventListener("click", function (e) { var b = e.target.closest("[data-n]"); if (!b) return; S.n = +b.getAttribute("data-n"); $$("#nseg button").forEach(function (x) { x.classList.toggle("on", x === b); }); });

  function words(s) { /* palavras mais fortes do briefing, para os atalhos externos quando a IA está fora */
    var stop = /^(de|da|do|das|dos|e|a|o|as|os|um|uma|para|com|sem|em|no|na|nos|nas|que|por|the|and|for|with|of|to|in|on|a|an|el|la|los|las|un|una|y|con|il|lo|gli|le|per|di|del|et|des|du|pour|avec|les|une)$/i;
    return (s || "").replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/\s+/).filter(function (w) { return w.length > 3 && !stop.test(w); }).slice(0, 5).join(" ");
  }
  function extLinks(q) {
    var e = encodeURIComponent(q);
    return [["Pinterest", "https://www.pinterest.com/search/pins/?q=" + e, "#E60023"], ["Behance", "https://www.behance.net/search/projects?search=" + e, "#1769FF"], ["Savee", "https://savee.it/search/?q=" + e, "#0F0F0F"], ["Dribbble", "https://dribbble.com/search/" + e, "#EA4C89"]]
      .map(function (x) { return '<a href="' + x[1] + '" target="_blank" rel="noopener" style="--c:' + x[2] + '"><i></i>' + x[0] + " ↗</a>"; }).join("");
  }
  function err(k, extra) { var e = $("#err"); e.innerHTML = k ? esc(T(k)) + (extra || "") : ""; e.classList.toggle("on", !!k); }

  /* ---------------------------------------------------------------- chamadas */
  function post(path, body) {
    if (!API || live === false) return Promise.reject({ k: "e.off" });
    return fetch(API + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || !j.ok) { var c = j && j.errors && j.errors[0]; throw { k: c === "off" ? "e.off" : c === "rate" ? "e.rate" : c === "brief" ? "e.brief" : c === "ai" ? "e.ai" : "e.net" }; }
        return j; }); }, function () { throw { k: "e.net" }; });
  }
  function ctx(n) {
    return { lang: lang, briefing: bf.value.trim(), formats: S.fmts.map(function (i) { return I.en.f[i]; }), n: n,
      liked: S.refs.filter(function (r) { return r.v === "y"; }).map(function (r) { return { q: r.q, why: r.why }; }),
      disliked: S.refs.filter(function (r) { return r.v === "n"; }).map(function (r) { return { q: r.q }; }),
      answers: S.answers.slice(), seen: S.seen.slice(-300) };
  }

  /* ---------------------------------------------------------------- gerar */
  var stepT = [];
  function loading(on) {
    stepT.forEach(clearTimeout); stepT = [];
    var L = $("#load"), li = $$("#steps li");
    L.hidden = !on;
    li.forEach(function (x) { x.className = ""; });
    if (!on) return;
    [0, 1400, 3200, 5200].forEach(function (t, i) { stepT.push(setTimeout(function () { if (i) li[i - 1].className = "ok"; li[i].className = "on"; }, t)); });
    L.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  $("#go").addEventListener("click", function () {
    var b = bf.value.trim();
    if (b.length < 12) { err("e.brief"); bf.focus(); return; }
    if (S.busy) return;
    err(null); S.busy = true; var btn = this; btn.disabled = true; btn.classList.add("busy");
    S.refs = []; S.answers = []; S.seen = []; S.noSinceAsk = 0; S.asked = 0; $("#aki").hidden = true;
    loading(true);
    post("/refs/plan", ctx(S.n)).then(function (j) {
      S.plan = j; add(j.refs, false); loading(false); show(); save();
    }).catch(function (e) {
      loading(false);
      err(e.k, e.k === "e.off" ? '<div class="ext">' + extLinks(words(b)) + "</div>" : "");
    }).then(function () { S.busy = false; btn.disabled = false; btn.classList.remove("busy"); });
  });
  function add(list, fresh) { (list || []).forEach(function (r) { r.v = null; r.fresh = !!fresh; S.refs.push(r); S.seen.push(r.id); }); }
  function show() {
    $("#board").hidden = false; drawDir(); drawGrid(true); tally();
    setTimeout(function () { $("#board").scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
  }

  /* ---------------------------------------------------------------- painel */
  function drawDir() {
    var p = S.plan || {};
    $("#sum").textContent = p.summary || ""; $("#direction").textContent = p.direction ? "“" + p.direction + "”" : "";
    $("#pal").innerHTML = (p.palette || []).map(function (c) { return '<button type="button" style="background:' + c + '" data-hex="' + c + '" aria-label="' + c + '"><span>' + c + "</span></button>"; }).join("");
    $("#kws").innerHTML = (p.keywords || []).map(function (k) { return "<span>" + esc(k) + "</span>"; }).join("");
    $("#ext").innerHTML = extLinks(p.search || words(bf.value));
  }
  $("#pal").addEventListener("click", function (e) { var b = e.target.closest("[data-hex]"); if (b) copy(b.getAttribute("data-hex"), T("hex", { c: b.getAttribute("data-hex") })); });
  var ICY = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICN = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  function card(r, i, anim) {
    var tilt = ((i * 37) % 5 - 2) * 0.6;
    var dims = r.w && r.h ? ' width="' + r.w + '" height="' + r.h + '"' : "";
    return '<article class="ref' + (r.v === "y" ? " yes" : r.v === "n" ? " no" : "") + '" data-id="' + esc(r.id) + '" style="--i:' + (anim ? i : 0) + ";--rt:" + tilt + "deg;" + (anim ? "" : "animation:none") + '">' +
      '<button type="button" class="im" style="--c:' + esc(r.color || "#ddd") + '" aria-label="' + esc(r.alt || r.q) + '"><img src="' + esc(r.thumb) + '" alt="' + esc(r.alt || r.q) + '"' + dims + ' loading="lazy" decoding="async" onload="this.classList.add(\'ld\')" onerror="this.closest(\'.ref\').remove()"></button>' +
      '<span class="n">' + String(i + 1).padStart(2, "0") + (r.fresh ? " · " + T("new") : "") + '</span><span class="tag">' + esc(T("v.yes")) + "</span>" +
      '<div class="bd"><p class="why">' + esc(r.why) + '</p><span class="q">' + esc(r.q) + "</span>" +
      '<div class="cr"><a href="' + esc(r.link) + '" target="_blank" rel="noopener">' + esc(T("cr", { a: r.author || "—", s: r.source })) + "</a>" + (r.license ? "<span>" + esc(r.license) + "</span>" : "") + "</div>" +
      '<div class="vt"><button type="button" class="y" aria-label="' + esc(T("v.yes")) + '">' + ICY + "<span>" + esc(T("v.yes")) + '</span></button><button type="button" class="x" aria-label="' + esc(T("v.no")) + '">' + ICN + "<span>" + esc(T("v.no")) + "</span></button></div></div></article>";
  }
  function drawGrid(anim) {
    var g = $("#grid");
    g.innerHTML = S.refs.length ? S.refs.map(function (r, i) { return card(r, i, anim); }).join("") : '<p class="empty">' + esc(T("empty")) + "</p>";
    $$("img", g).forEach(function (im) { if (im.complete && im.naturalWidth) im.classList.add("ld"); });
  }
  function tally() {
    $("#nYes").textContent = S.refs.filter(function (r) { return r.v === "y"; }).length;
    $("#nNo").textContent = S.refs.filter(function (r) { return r.v === "n"; }).length;
  }
  function find(id) { for (var i = 0; i < S.refs.length; i++) if (S.refs[i].id === id) return S.refs[i]; return null; }
  $("#grid").addEventListener("click", function (e) {
    var a = e.target.closest(".ref"); if (!a) return;
    var r = find(a.getAttribute("data-id")); if (!r) return;
    if (e.target.closest(".im")) { lightbox(r); return; }
    var y = e.target.closest(".y"), x = e.target.closest(".x"); if (!y && !x) return;
    var v = y ? "y" : "n", prev = r.v;
    r.v = prev === v ? null : v;
    a.classList.toggle("yes", r.v === "y"); a.classList.toggle("no", r.v === "n");
    if (r.v === "y" && r.dl && API) post("/refs/used", { dl: r.dl }).catch(function () {});
    if (r.v === "n" && prev !== "n") S.noSinceAsk++;
    tally(); save();
    if (S.noSinceAsk >= 2 && $("#aki").hidden) ask();
  });

  /* ---------------------------------------------------------------- Akinator */
  function ask() {
    S.noSinceAsk = 0;
    var A = $("#aki"); A.hidden = false;
    $("#akiN").textContent = T("a.n", { n: S.asked + 1 }); $("#akiQ").textContent = "…"; $("#akiO").innerHTML = "";
    A.scrollIntoView({ behavior: "smooth", block: "center" });
    post("/refs/ask", ctx(3)).then(function (j) {
      $("#akiQ").textContent = j.question;
      $("#akiO").innerHTML = j.options.map(function (o, i) { return '<button type="button" style="--i:' + i + '" data-o="' + esc(o) + '">' + esc(o) + "</button>"; }).join("") +
        '<button type="button" class="skip" style="--i:' + j.options.length + '" data-o="">' + esc(T("a.skip")) + "</button>";
      A.setAttribute("data-q", j.question);
    }).catch(function (e) { A.hidden = true; toast(T(e.k)); });
  }
  $("#akiO").addEventListener("click", function (e) {
    var b = e.target.closest("[data-o]"); if (!b) return;
    var A = $("#aki"), o = b.getAttribute("data-o");
    if (o) S.answers.push({ q: A.getAttribute("data-q"), a: o });
    S.asked++; A.hidden = true;
    replace();
  });
  $("#akiX").addEventListener("click", function () { $("#aki").hidden = true; });
  $("#refine").addEventListener("click", ask);

  /* troca o que foi rejeitado por novas referências, guiadas pelos votos e respostas */
  function replace() {
    var gone = S.refs.filter(function (r) { return r.v === "n"; }).length;
    fetchMore(Math.max(3, Math.min(10, gone || 4)), true, $("#refine"));
  }
  $("#more").addEventListener("click", function () { fetchMore(5, false, this); });
  function fetchMore(n, dropNo, btn) {
    if (S.busy) return; S.busy = true; btn.disabled = true; btn.classList.add("busy");
    post("/refs/plan", ctx(n)).then(function (j) {
      S.refs.forEach(function (r) { r.fresh = false; });
      if (dropNo) { $$(".ref.no").forEach(function (el) { el.classList.add("out"); }); }
      setTimeout(function () {
        if (dropNo) S.refs = S.refs.filter(function (r) { return r.v !== "n"; });
        var fresh = j.refs || []; fresh.forEach(function (r) { r.v = null; r.fresh = true; S.seen.push(r.id); });
        S.refs = fresh.concat(S.refs);
        if (j.direction) { S.plan.direction = j.direction; S.plan.palette = j.palette && j.palette.length ? j.palette : S.plan.palette; S.plan.keywords = j.keywords && j.keywords.length ? j.keywords : S.plan.keywords; S.plan.search = j.search || S.plan.search; drawDir(); }
        drawGrid(true); tally(); save();
        $("#bar").scrollIntoView({ behavior: "smooth", block: "start" });
      }, dropNo ? 420 : 0);
    }).catch(function (e) { toast(T(e.k)); }).then(function () { S.busy = false; btn.disabled = false; btn.classList.remove("busy"); });
  }

  /* ---------------------------------------------------------------- copiar, lightbox, aviso */
  function copy(text, msg) {
    var ok = function () { toast(msg); };
    if (navigator.clipboard && W.isSecureContext) navigator.clipboard.writeText(text).then(ok, function () { fallback(); });
    else fallback();
    function fallback() { var t = D.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; D.body.appendChild(t); t.select(); try { D.execCommand("copy"); ok(); } catch (e) {} t.remove(); }
  }
  $("#copy").addEventListener("click", function () {
    var liked = S.refs.filter(function (r) { return r.v === "y"; }), list = liked.length ? liked : S.refs.filter(function (r) { return r.v !== "n"; });
    var p = S.plan || {}, b = bf.value.trim();
    var out = T("copyH", { b: b.length > 90 ? b.slice(0, 90) + "…" : b }) + "\n\n" + (p.direction ? p.direction + "\n" : "") + ((p.palette || []).length ? p.palette.join(" ") + "\n" : "") + "\n" +
      list.map(function (r, i) { return (i + 1) + ". " + r.why + "\n   " + r.link + "\n   " + T("cr", { a: r.author || "—", s: r.source }) + (r.license ? " · " + r.license : ""); }).join("\n\n");
    copy(out, T("copied"));
  });
  var tT = 0;
  function toast(m) { var t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tT); tT = setTimeout(function () { t.classList.remove("on"); }, 2200); }
  function lightbox(r) {
    var L = $("#lb"); $("#lbImg").src = r.src || r.thumb; $("#lbImg").alt = r.alt || r.q;
    $("#lbCap").innerHTML = esc(r.why) + "<br>" + esc(T("cr", { a: r.author || "—", s: r.source })) + (r.license ? " · " + esc(r.license) : "") + ' · <a href="' + esc(r.link) + '" target="_blank" rel="noopener">' + esc(T("src")) + "</a>";
    L.hidden = false; D.body.style.overflow = "hidden";
  }
  function closeLb() { $("#lb").hidden = true; D.body.style.overflow = ""; }
  $("#lbX").addEventListener("click", closeLb);
  $("#lb").addEventListener("click", function (e) { if (e.target === this) closeLb(); });
  D.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeLb(); $("#aki").hidden = true; } });

  /* ---------------------------------------------------------------- guardar o último painel neste navegador */
  function save() { try { store("refs-board", JSON.stringify({ b: bf.value, f: S.fmts, n: S.n, plan: S.plan, refs: S.refs.slice(0, 40), answers: S.answers, seen: S.seen.slice(-300), t: Date.now() })); } catch (e) {} }
  function restore() {
    var s = store("refs-board"); if (!s) return;
    try {
      var j = JSON.parse(s); if (!j || !j.plan || Date.now() - j.t > 14 * 864e5) return;
      bf.value = j.b || ""; cnt(); S.fmts = j.f || []; S.n = j.n || 8; S.plan = j.plan; S.refs = j.refs || []; S.answers = j.answers || []; S.seen = j.seen || [];
      S.refs.forEach(function (r) { r.fresh = false; });
      $$("#nseg button").forEach(function (x) { x.classList.toggle("on", +x.getAttribute("data-n") === S.n); });
      $("#board").hidden = false;
    } catch (e) {}
  }

  /* ---------------------------------------------------------------- início */
  restore(); applyLang(); cnt();
  if (!API) { live = false; $("#offline").hidden = false; }
  else fetch(API + "/health").then(function (r) { return r.json(); }).then(function (h) { live = !!h.refs; if (!live) $("#offline").hidden = false; }).catch(function () { $("#offline").hidden = false; });
})();
