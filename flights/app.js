/* FlightS · alertas de passagem no Telegram. Front-end estático; o back-end é o vitor-api (Cloudflare). */
(function () {
  "use strict";
  var D = document, W = window, API = (W.VG_API || "").replace(/\/$/, "");
  function $(s, c) { return (c || D).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------------------------------------------------------------- textos */
  var I = {
    pt: { "nav.how": "Como funciona", "nav.port": "Portfólio do Vitor ↗", "hero.kicker": "Google Flights + Telegram · grátis", "hero.title": "A passagem no preço certo, direto no seu Telegram.", "hero.sub": "Você diz para onde quer ir, quando e quanto aceita pagar. O FlightS vigia os preços duas vezes por dia e te avisa quando a tarifa aparece.",
      "form.title": "Criar alerta", "off.t": "Em ativação.", "off.d": "O motor de alertas liga assim que o back-end for publicado. Você já pode montar a sua busca.",
      "trip.rt": "Ida e volta", "trip.ow": "Só ida", "pax.adults": "Adultos", "pax.one": "1 adulto", "pax.n": "{n} adultos", "cls.t": "Classe", "cls.1": "Econômica", "cls.2": "Premium", "cls.3": "Executiva", "cls.4": "Primeira",
      "f.from": "De onde", "f.fromPh": "Cidade ou aeroporto", "f.to": "Para onde", "f.toPh": "Cidade ou aeroporto", "f.swap": "Inverter", "f.dep": "Datas de ida", "f.depHint": "Até 3 datas. Cada uma vira uma busca.", "f.ret": "Volta", "f.retHint": "Mesma duração de viagem para cada ida.",
      "f.pickDep": "Escolher datas", "f.pickRet": "Escolher volta", "cal.ok": "Pronto", "cal.dep": "{n} de 3 datas de ida", "cal.ret": "Escolha a data de volta",
      "p.title": "Preferências", "p.times": "Horário de saída", "p.stops": "Paradas", "p.air": "Companhias (opcional)", "p.price": "Faixa de preço por pessoa", "p.min": "mínimo", "p.max": "máximo",
      "t.dawn": "Madrugada", "t.morning": "Manhã", "t.afternoon": "Tarde", "t.night": "Noite", "s.0": "Qualquer", "s.1": "Só direto", "s.2": "Até 1 parada", "a.any": "Todas",
      "f.tg": "Seu @ no Telegram", "f.tgPh": "@seuusuario", "f.tgHint": "Sem senha e sem cadastro: no próximo passo você ativa o alerta em um toque.", "b.peek": "Ver preços agora", "b.go": "Criar alerta no Telegram",
      "e.from": "Escolha a origem na lista.", "e.to": "Escolha um destino diferente da origem.", "e.dates": "Escolha pelo menos uma data de ida.", "e.ret": "Escolha a data de volta.", "e.price": "O mínimo não pode passar do máximo.", "e.tg": "Coloque o seu @ do Telegram.", "e.rate": "Muitas tentativas hoje. Tente amanhã.", "e.budget": "A cota de buscas do dia acabou. Crie o alerta que ele roda na próxima janela.", "e.off": "A plataforma ainda está em ativação.", "e.net": "Não consegui falar com o servidor. Tente de novo.",
      "a.s1": "Alerta criado", "a.s2": "Abra o bot", "a.s3": "Ativado", "a.title": "Falta um toque.", "a.desc": "O Telegram não deixa bots puxarem conversa. Abra o FlightS no Telegram e toque em Iniciar: o alerta liga na hora.", "a.open": "Ativar no Telegram", "a.wait": "Esperando você tocar em Iniciar…", "a.ok": "Pronto! Os avisos vão chegar no seu Telegram.", "a.qr": "No computador? Aponte a câmera do celular.",
      "r.title": "Preços agora · {d}", "r.gf": "Abrir no Google Flights ↗", "r.none": "Nenhum voo com esses filtros nessa data. Afrouxe horário, companhia ou preço.", "r.direct": "Direto", "r.stop1": "1 parada", "r.stops": "{n} paradas", "r.low": "Preço baixo para a rota", "r.typical": "Preço típico", "r.high": "Preço alto", "r.range": "Faixa comum: {a} a {b}",
      "h.title": "Como funciona", "h.1t": "Você define", "h.1d": "Rota, até 3 datas, horários, companhias e a faixa de preço que faz sentido pra você.", "h.2t": "O FlightS vigia", "h.2d": "Duas vezes por dia ele consulta os preços do Google Flights para cada data, por 30 dias.", "h.3t": "Chega no Telegram", "h.3d": "Bateu no seu preço, você recebe o voo, o valor e o link para comprar. Sem spam.",
      "ft.by": "Um projeto de", "ft.note": "Preços do Google Flights via SerpApi. Podem mudar até a compra. Guardamos só a rota e o seu chat do Telegram, por até 40 dias." },
    en: { "nav.how": "How it works", "nav.port": "Vitor's portfolio ↗", "hero.kicker": "Google Flights + Telegram · free", "hero.title": "The right fare, straight to your Telegram.", "hero.sub": "Tell us where you want to go, when, and how much you'll pay. FlightS checks prices twice a day and pings you when the fare shows up.",
      "form.title": "Create alert", "off.t": "Going live soon.", "off.d": "The alert engine turns on as soon as the back end is published. You can already set up your search.",
      "trip.rt": "Round trip", "trip.ow": "One way", "pax.adults": "Adults", "pax.one": "1 adult", "pax.n": "{n} adults", "cls.t": "Class", "cls.1": "Economy", "cls.2": "Premium", "cls.3": "Business", "cls.4": "First",
      "f.from": "From", "f.fromPh": "City or airport", "f.to": "To", "f.toPh": "City or airport", "f.swap": "Swap", "f.dep": "Departure dates", "f.depHint": "Up to 3 dates. Each one is a search.", "f.ret": "Return", "f.retHint": "Same trip length for each departure.",
      "f.pickDep": "Pick dates", "f.pickRet": "Pick return", "cal.ok": "Done", "cal.dep": "{n} of 3 departure dates", "cal.ret": "Pick the return date",
      "p.title": "Preferences", "p.times": "Departure time", "p.stops": "Stops", "p.air": "Airlines (optional)", "p.price": "Price range per person", "p.min": "min", "p.max": "max",
      "t.dawn": "Overnight", "t.morning": "Morning", "t.afternoon": "Afternoon", "t.night": "Evening", "s.0": "Any", "s.1": "Nonstop only", "s.2": "Up to 1 stop", "a.any": "All",
      "f.tg": "Your Telegram @", "f.tgPh": "@yourusername", "f.tgHint": "No password, no sign-up: in the next step you turn the alert on with one tap.", "b.peek": "See prices now", "b.go": "Create Telegram alert",
      "e.from": "Pick the origin from the list.", "e.to": "Pick a destination different from the origin.", "e.dates": "Pick at least one departure date.", "e.ret": "Pick the return date.", "e.price": "Min can't be higher than max.", "e.tg": "Add your Telegram @.", "e.rate": "Too many tries today. Try again tomorrow.", "e.budget": "Today's search quota is used up. Create the alert and it runs in the next window.", "e.off": "The platform is still going live.", "e.net": "Couldn't reach the server. Try again.",
      "a.s1": "Alert created", "a.s2": "Open the bot", "a.s3": "Active", "a.title": "One tap left.", "a.desc": "Telegram doesn't let bots start conversations. Open FlightS on Telegram and tap Start: the alert goes live right away.", "a.open": "Activate on Telegram", "a.wait": "Waiting for you to tap Start…", "a.ok": "Done! Alerts will arrive on your Telegram.", "a.qr": "On a computer? Point your phone camera here.",
      "r.title": "Prices now · {d}", "r.gf": "Open in Google Flights ↗", "r.none": "No flights match these filters on that date. Loosen time, airline or price.", "r.direct": "Nonstop", "r.stop1": "1 stop", "r.stops": "{n} stops", "r.low": "Low price for this route", "r.typical": "Typical price", "r.high": "High price", "r.range": "Usual range: {a} to {b}",
      "h.title": "How it works", "h.1t": "You set it", "h.1d": "Route, up to 3 dates, times, airlines and the price range that works for you.", "h.2t": "FlightS watches", "h.2d": "Twice a day it checks Google Flights prices for each date, for 30 days.", "h.3t": "It lands on Telegram", "h.3d": "When it hits your price you get the flight, the fare and the link to book. No spam.",
      "ft.by": "A project by", "ft.note": "Google Flights prices via SerpApi. They can change until you book. We only keep the route and your Telegram chat, for up to 40 days." },
    es: { "nav.how": "Cómo funciona", "nav.port": "Portafolio de Vitor ↗", "hero.kicker": "Google Flights + Telegram · gratis", "hero.title": "El pasaje al precio justo, directo en tu Telegram.", "hero.sub": "Dices adónde quieres ir, cuándo y cuánto aceptas pagar. FlightS revisa los precios dos veces al día y te avisa cuando aparece la tarifa.",
      "form.title": "Crear alerta", "off.t": "En activación.", "off.d": "El motor de alertas se enciende en cuanto se publique el back-end. Ya puedes armar tu búsqueda.",
      "trip.rt": "Ida y vuelta", "trip.ow": "Solo ida", "pax.adults": "Adultos", "pax.one": "1 adulto", "pax.n": "{n} adultos", "cls.t": "Clase", "cls.1": "Turista", "cls.2": "Premium", "cls.3": "Business", "cls.4": "Primera",
      "f.from": "Origen", "f.fromPh": "Ciudad o aeropuerto", "f.to": "Destino", "f.toPh": "Ciudad o aeropuerto", "f.swap": "Invertir", "f.dep": "Fechas de ida", "f.depHint": "Hasta 3 fechas. Cada una es una búsqueda.", "f.ret": "Vuelta", "f.retHint": "Misma duración de viaje para cada ida.",
      "f.pickDep": "Elegir fechas", "f.pickRet": "Elegir vuelta", "cal.ok": "Listo", "cal.dep": "{n} de 3 fechas de ida", "cal.ret": "Elige la fecha de vuelta",
      "p.title": "Preferencias", "p.times": "Hora de salida", "p.stops": "Escalas", "p.air": "Aerolíneas (opcional)", "p.price": "Rango de precio por persona", "p.min": "mínimo", "p.max": "máximo",
      "t.dawn": "Madrugada", "t.morning": "Mañana", "t.afternoon": "Tarde", "t.night": "Noche", "s.0": "Cualquiera", "s.1": "Solo directo", "s.2": "Hasta 1 escala", "a.any": "Todas",
      "f.tg": "Tu @ de Telegram", "f.tgPh": "@tuusuario", "f.tgHint": "Sin contraseña ni registro: en el siguiente paso activas la alerta con un toque.", "b.peek": "Ver precios ahora", "b.go": "Crear alerta en Telegram",
      "e.from": "Elige el origen de la lista.", "e.to": "Elige un destino distinto del origen.", "e.dates": "Elige al menos una fecha de ida.", "e.ret": "Elige la fecha de vuelta.", "e.price": "El mínimo no puede superar el máximo.", "e.tg": "Escribe tu @ de Telegram.", "e.rate": "Demasiados intentos hoy. Prueba mañana.", "e.budget": "Se acabó la cuota de búsquedas del día. Crea la alerta y correrá en la próxima ventana.", "e.off": "La plataforma aún está en activación.", "e.net": "No pude conectar con el servidor. Inténtalo de nuevo.",
      "a.s1": "Alerta creada", "a.s2": "Abre el bot", "a.s3": "Activada", "a.title": "Falta un toque.", "a.desc": "Telegram no deja que los bots inicien conversaciones. Abre FlightS en Telegram y toca Iniciar: la alerta se activa al instante.", "a.open": "Activar en Telegram", "a.wait": "Esperando a que toques Iniciar…", "a.ok": "¡Listo! Los avisos llegarán a tu Telegram.", "a.qr": "¿En la computadora? Apunta la cámara del móvil.",
      "r.title": "Precios ahora · {d}", "r.gf": "Abrir en Google Flights ↗", "r.none": "Ningún vuelo con esos filtros en esa fecha. Afloja horario, aerolínea o precio.", "r.direct": "Directo", "r.stop1": "1 escala", "r.stops": "{n} escalas", "r.low": "Precio bajo para la ruta", "r.typical": "Precio típico", "r.high": "Precio alto", "r.range": "Rango habitual: {a} a {b}",
      "h.title": "Cómo funciona", "h.1t": "Tú defines", "h.1d": "Ruta, hasta 3 fechas, horarios, aerolíneas y el rango de precio que te conviene.", "h.2t": "FlightS vigila", "h.2d": "Dos veces al día consulta los precios de Google Flights para cada fecha, durante 30 días.", "h.3t": "Llega a Telegram", "h.3d": "Cuando toca tu precio recibes el vuelo, el valor y el enlace para comprar. Sin spam.",
      "ft.by": "Un proyecto de", "ft.note": "Precios de Google Flights vía SerpApi. Pueden cambiar hasta la compra. Solo guardamos la ruta y tu chat de Telegram, hasta 40 días." },
    it: { "nav.how": "Come funziona", "nav.port": "Portfolio di Vitor ↗", "hero.kicker": "Google Flights + Telegram · gratis", "hero.title": "Il volo al prezzo giusto, dritto sul tuo Telegram.", "hero.sub": "Dici dove vuoi andare, quando e quanto sei disposto a pagare. FlightS controlla i prezzi due volte al giorno e ti avvisa quando la tariffa arriva.",
      "form.title": "Crea avviso", "off.t": "In attivazione.", "off.d": "Il motore degli avvisi si accende appena il back-end viene pubblicato. Puoi già preparare la ricerca.",
      "trip.rt": "Andata e ritorno", "trip.ow": "Solo andata", "pax.adults": "Adulti", "pax.one": "1 adulto", "pax.n": "{n} adulti", "cls.t": "Classe", "cls.1": "Economy", "cls.2": "Premium", "cls.3": "Business", "cls.4": "Prima",
      "f.from": "Da", "f.fromPh": "Città o aeroporto", "f.to": "A", "f.toPh": "Città o aeroporto", "f.swap": "Inverti", "f.dep": "Date di andata", "f.depHint": "Fino a 3 date. Ognuna è una ricerca.", "f.ret": "Ritorno", "f.retHint": "Stessa durata del viaggio per ogni andata.",
      "f.pickDep": "Scegli le date", "f.pickRet": "Scegli il ritorno", "cal.ok": "Fatto", "cal.dep": "{n} di 3 date di andata", "cal.ret": "Scegli la data di ritorno",
      "p.title": "Preferenze", "p.times": "Orario di partenza", "p.stops": "Scali", "p.air": "Compagnie (facoltativo)", "p.price": "Fascia di prezzo a persona", "p.min": "minimo", "p.max": "massimo",
      "t.dawn": "Notte", "t.morning": "Mattina", "t.afternoon": "Pomeriggio", "t.night": "Sera", "s.0": "Qualsiasi", "s.1": "Solo diretti", "s.2": "Fino a 1 scalo", "a.any": "Tutte",
      "f.tg": "Il tuo @ di Telegram", "f.tgPh": "@iltuonome", "f.tgHint": "Niente password né registrazione: al passo successivo attivi l'avviso con un tocco.", "b.peek": "Vedi i prezzi ora", "b.go": "Crea avviso su Telegram",
      "e.from": "Scegli la partenza dall'elenco.", "e.to": "Scegli una destinazione diversa dalla partenza.", "e.dates": "Scegli almeno una data di andata.", "e.ret": "Scegli la data di ritorno.", "e.price": "Il minimo non può superare il massimo.", "e.tg": "Inserisci il tuo @ di Telegram.", "e.rate": "Troppi tentativi oggi. Riprova domani.", "e.budget": "La quota di ricerche di oggi è finita. Crea l'avviso: partirà alla prossima finestra.", "e.off": "La piattaforma è ancora in attivazione.", "e.net": "Non riesco a contattare il server. Riprova.",
      "a.s1": "Avviso creato", "a.s2": "Apri il bot", "a.s3": "Attivo", "a.title": "Manca un tocco.", "a.desc": "Telegram non permette ai bot di iniziare le conversazioni. Apri FlightS su Telegram e tocca Avvia: l'avviso parte subito.", "a.open": "Attiva su Telegram", "a.wait": "In attesa che tocchi Avvia…", "a.ok": "Fatto! Gli avvisi arriveranno sul tuo Telegram.", "a.qr": "Sei al computer? Inquadra con la fotocamera del telefono.",
      "r.title": "Prezzi ora · {d}", "r.gf": "Apri su Google Flights ↗", "r.none": "Nessun volo con questi filtri in quella data. Allarga orario, compagnia o prezzo.", "r.direct": "Diretto", "r.stop1": "1 scalo", "r.stops": "{n} scali", "r.low": "Prezzo basso per la tratta", "r.typical": "Prezzo nella media", "r.high": "Prezzo alto", "r.range": "Fascia abituale: {a}–{b}",
      "h.title": "Come funziona", "h.1t": "Tu imposti", "h.1d": "Tratta, fino a 3 date, orari, compagnie e la fascia di prezzo giusta per te.", "h.2t": "FlightS controlla", "h.2d": "Due volte al giorno verifica i prezzi di Google Flights per ogni data, per 30 giorni.", "h.3t": "Arriva su Telegram", "h.3d": "Quando tocca il tuo prezzo ricevi il volo, la tariffa e il link per prenotare. Niente spam.",
      "ft.by": "Un progetto di", "ft.note": "Prezzi di Google Flights tramite SerpApi. Possono cambiare fino all'acquisto. Conserviamo solo la tratta e la tua chat di Telegram, fino a 40 giorni." },
    fr: { "nav.how": "Comment ça marche", "nav.port": "Portfolio de Vitor ↗", "hero.kicker": "Google Flights + Telegram · gratuit", "hero.title": "Le billet au bon prix, directement sur votre Telegram.", "hero.sub": "Dites où vous voulez aller, quand et combien vous êtes prêt à payer. FlightS vérifie les prix deux fois par jour et vous prévient quand le tarif apparaît.",
      "form.title": "Créer une alerte", "off.t": "Mise en service imminente.", "off.d": "Le moteur d'alertes démarre dès que le back-end est publié. Vous pouvez déjà préparer votre recherche.",
      "trip.rt": "Aller-retour", "trip.ow": "Aller simple", "pax.adults": "Adultes", "pax.one": "1 adulte", "pax.n": "{n} adultes", "cls.t": "Classe", "cls.1": "Économique", "cls.2": "Premium", "cls.3": "Affaires", "cls.4": "Première",
      "f.from": "Départ", "f.fromPh": "Ville ou aéroport", "f.to": "Arrivée", "f.toPh": "Ville ou aéroport", "f.swap": "Inverser", "f.dep": "Dates de départ", "f.depHint": "Jusqu'à 3 dates. Chacune est une recherche.", "f.ret": "Retour", "f.retHint": "Même durée de séjour pour chaque départ.",
      "f.pickDep": "Choisir les dates", "f.pickRet": "Choisir le retour", "cal.ok": "OK", "cal.dep": "{n} sur 3 dates de départ", "cal.ret": "Choisissez la date de retour",
      "p.title": "Préférences", "p.times": "Heure de départ", "p.stops": "Escales", "p.air": "Compagnies (facultatif)", "p.price": "Fourchette de prix par personne", "p.min": "min.", "p.max": "max.",
      "t.dawn": "Nuit", "t.morning": "Matin", "t.afternoon": "Après-midi", "t.night": "Soir", "s.0": "Peu importe", "s.1": "Direct uniquement", "s.2": "1 escale max.", "a.any": "Toutes",
      "f.tg": "Votre @ Telegram", "f.tgPh": "@votrepseudo", "f.tgHint": "Sans mot de passe ni inscription : à l'étape suivante, vous activez l'alerte en un geste.", "b.peek": "Voir les prix", "b.go": "Créer l'alerte Telegram",
      "e.from": "Choisissez le départ dans la liste.", "e.to": "Choisissez une arrivée différente du départ.", "e.dates": "Choisissez au moins une date de départ.", "e.ret": "Choisissez la date de retour.", "e.price": "Le minimum ne peut pas dépasser le maximum.", "e.tg": "Ajoutez votre @ Telegram.", "e.rate": "Trop d'essais aujourd'hui. Réessayez demain.", "e.budget": "Le quota de recherches du jour est épuisé. Créez l'alerte, elle tournera au prochain créneau.", "e.off": "La plateforme est encore en cours d'activation.", "e.net": "Impossible de joindre le serveur. Réessayez.",
      "a.s1": "Alerte créée", "a.s2": "Ouvrez le bot", "a.s3": "Activée", "a.title": "Plus qu'un geste.", "a.desc": "Telegram ne laisse pas les bots démarrer une conversation. Ouvrez FlightS sur Telegram et touchez Démarrer : l'alerte s'active tout de suite.", "a.open": "Activer sur Telegram", "a.wait": "On attend que vous touchiez Démarrer…", "a.ok": "C'est fait ! Les alertes arriveront sur votre Telegram.", "a.qr": "Sur ordinateur ? Visez avec l'appareil photo du téléphone.",
      "r.title": "Prix maintenant · {d}", "r.gf": "Ouvrir dans Google Flights ↗", "r.none": "Aucun vol avec ces filtres à cette date. Élargissez l'horaire, la compagnie ou le prix.", "r.direct": "Direct", "r.stop1": "1 escale", "r.stops": "{n} escales", "r.low": "Prix bas pour ce trajet", "r.typical": "Prix habituel", "r.high": "Prix élevé", "r.range": "Fourchette habituelle : {a} à {b}",
      "h.title": "Comment ça marche", "h.1t": "Vous définissez", "h.1d": "Trajet, jusqu'à 3 dates, horaires, compagnies et la fourchette de prix qui vous convient.", "h.2t": "FlightS surveille", "h.2d": "Deux fois par jour, il consulte les prix Google Flights pour chaque date, pendant 30 jours.", "h.3t": "Ça arrive sur Telegram", "h.3d": "Dès que votre prix est atteint, vous recevez le vol, le tarif et le lien pour réserver. Pas de spam.",
      "ft.by": "Un projet de", "ft.note": "Prix Google Flights via SerpApi. Ils peuvent changer jusqu'à l'achat. Nous ne gardons que le trajet et votre chat Telegram, 40 jours au plus." }
  };
  var LOC = { pt: "pt-BR", en: "en-US", es: "es-ES", it: "it-IT", fr: "fr-FR" };
  var lang = (function () { var q = (location.search.match(/[?&]lang=(pt|en|es|it|fr)/) || [])[1]; if (q) return q; var s = store("vg-lang"); if (s && I[s]) return s; var n = (navigator.language || "pt").slice(0, 2); return I[n] ? n : "pt"; })();
  function T(k, o) { var s = (I[lang] && I[lang][k]) || I.pt[k] || k; if (o) Object.keys(o).forEach(function (x) { s = s.split("{" + x + "}").join(o[x]); }); return s; }
  function money(v) { return new Intl.NumberFormat(LOC[lang], { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(v); }
  function dshort(d) { return new Date(d + "T12:00:00Z").toLocaleDateString(LOC[lang], { day: "2-digit", month: "short", timeZone: "UTC" }).replace(".", ""); }

  /* ---------------------------------------------------------------- estado */
  var S = { trip: "rt", adults: 1, cls: 1, from: null, to: null, dates: [], ret: null, times: [], stops: 0, airs: [], pMin: null, pMax: 900 };
  var AIR = [["LA", "LATAM"], ["G3", "GOL"], ["AD", "Azul"], ["TP", "TAP"], ["CM", "Copa"], ["AV", "Avianca"], ["AR", "Aerolíneas"], ["AA", "American"], ["UA", "United"], ["DL", "Delta"], ["AF", "Air France"], ["KL", "KLM"], ["IB", "Iberia"], ["LH", "Lufthansa"], ["EK", "Emirates"], ["QR", "Qatar"]];

  function applyLang() {
    D.documentElement.lang = LOC[lang];
    $$("[data-t]").forEach(function (n) { n.textContent = T(n.getAttribute("data-t")); });
    $$("[data-tp]").forEach(function (n) { n.placeholder = T(n.getAttribute("data-tp")); });
    $$("[data-ta]").forEach(function (n) { n.setAttribute("aria-label", T(n.getAttribute("data-ta"))); });
    $$(".lang button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-l") === lang); });
    D.title = "FlightS · " + T("hero.kicker");
    chips(); paxLabel(); dateLabels(); if (S.lastRes) showResults(S.lastRes);
  }
  $$(".lang button").forEach(function (b) { b.addEventListener("click", function () { lang = b.getAttribute("data-l"); store("vg-lang", lang); applyLang(); }); });

  /* ---------------------------------------------------------------- tipo de viagem, passageiros, classe */
  $$("[data-trip]").forEach(function (b) {
    b.addEventListener("click", function () {
      S.trip = b.getAttribute("data-trip");
      $$("[data-trip]").forEach(function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); });
      $("#retWrap").classList.toggle("off", S.trip === "ow");
    });
  });
  function paxLabel() { $("#paxLbl").textContent = (S.adults === 1 ? T("pax.one") : T("pax.n", { n: S.adults })) + " · " + T("cls." + S.cls); $("#paxN").textContent = S.adults; }
  $("#paxBtn").addEventListener("click", function (e) { e.stopPropagation(); var p = $("#paxPop"), o = p.hidden; closePops(); p.hidden = !o; $("#paxBtn").setAttribute("aria-expanded", String(o)); });
  $$("[data-pax]").forEach(function (b) { b.addEventListener("click", function () { S.adults = Math.max(1, Math.min(9, S.adults + +b.getAttribute("data-pax"))); paxLabel(); }); });
  $("#cls").addEventListener("change", function () { S.cls = +this.value; paxLabel(); });
  $("#paxPop").addEventListener("click", function (e) { e.stopPropagation(); });
  function closePops() { $("#paxPop").hidden = true; $("#paxBtn").setAttribute("aria-expanded", "false"); $("#cal").hidden = true; $$(".list").forEach(function (l) { l.hidden = true; }); }
  D.addEventListener("click", closePops);
  D.addEventListener("keydown", function (e) { if (e.key === "Escape") closePops(); });

  /* ---------------------------------------------------------------- aeroportos (autocomplete) */
  var AP = null, CN = {};
  fetch("airports.json").then(function (r) { return r.json(); }).then(function (j) { AP = j.a; CN = j.c; }).catch(function () { AP = []; });
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function search(q) {
    q = norm(q).trim(); if (!AP || q.length < 2) return [];
    var res = [], cities = {};
    AP.forEach(function (a) {
      var code = a[0].toLowerCase(), city = norm(a[1]), name = norm(a[2]);
      var sc = code === q ? 100 : city.indexOf(q) === 0 ? 60 - a[6] * 3 : name.indexOf(q) > -1 ? 30 - a[6] * 3 : city.indexOf(q) > -1 ? 25 - a[6] * 3 : -1;
      if (sc < 0) return;
      res.push({ s: sc + (a[3] === "BR" ? 3 : 0), a: a });
      var ck = a[1] + "|" + a[3]; (cities[ck] = cities[ck] || []).push(a);
    });
    res.sort(function (x, y) { return y.s - x.s; });
    var out = [];
    Object.keys(cities).forEach(function (k) { var L = cities[k]; if (L.length > 1 && norm(L[0][1]).indexOf(q) === 0) out.push({ group: true, city: L[0][1], cc: L[0][3], codes: L.slice(0, 4).map(function (x) { return x[0]; }) }); });
    return out.slice(0, 2).concat(res.slice(0, 7).map(function (r) { return { a: r.a }; }));
  }
  function bindAp(inp, list, codeEl, key) {
    var items = [], hi = -1;
    function draw() {
      list.innerHTML = items.map(function (it, i) {
        if (it.group) return '<li role="option" class="grp' + (i === hi ? " hi" : "") + '" data-i="' + i + '"><span class="ac">' + esc(it.codes.join(" · ")) + '</span><span><b>' + esc(it.city) + '</b><small>' + esc((CN[it.cc] || it.cc)) + ' · ' + it.codes.length + ' ✈</small></span></li>';
        var a = it.a; return '<li role="option" class="' + (i === hi ? "hi" : "") + '" data-i="' + i + '"><span class="ac">' + a[0] + '</span><span><b>' + esc(a[1] || a[2]) + '</b><small>' + esc(a[2]) + " · " + esc(CN[a[3]] || a[3]) + "</small></span></li>";
      }).join("");
      list.hidden = !items.length; inp.setAttribute("aria-expanded", String(!list.hidden));
    }
    function choose(it) {
      var v = it.group ? { code: it.codes.join(","), label: it.city, short: it.codes[0] + "+" , lat: null } : { code: it.a[0], label: it.a[1] || it.a[2], short: it.a[0], lat: it.a[4], lon: it.a[5] };
      S[key] = v; inp.value = v.label; codeEl.textContent = it.group ? it.codes.join(" · ") : v.code; list.hidden = true; route();
    }
    inp.addEventListener("input", function () { S[key] = null; codeEl.textContent = ""; items = search(inp.value); hi = items.length ? 0 : -1; draw(); route(); });
    inp.addEventListener("focus", function () { if (inp.value && !S[key]) { items = search(inp.value); draw(); } inp.select(); });
    inp.addEventListener("click", function (e) { e.stopPropagation(); });
    inp.addEventListener("keydown", function (e) {
      if (list.hidden) return;
      if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.min(items.length - 1, hi + 1); draw(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); hi = Math.max(0, hi - 1); draw(); }
      else if (e.key === "Enter") { e.preventDefault(); if (items[hi]) choose(items[hi]); }
    });
    list.addEventListener("mousedown", function (e) { var li = e.target.closest("li"); if (li) { e.preventDefault(); choose(items[+li.getAttribute("data-i")]); } });
    list.addEventListener("click", function (e) { e.stopPropagation(); });
  }
  bindAp($("#from"), $("#lFrom"), $("#cFrom"), "from");
  bindAp($("#to"), $("#lTo"), $("#cTo"), "to");
  $("#swap").addEventListener("click", function () {
    var a = S.from; S.from = S.to; S.to = a;
    $("#from").value = S.from ? S.from.label : ""; $("#to").value = S.to ? S.to.label : "";
    $("#cFrom").textContent = S.from ? S.from.code.split(",").join(" · ") : ""; $("#cTo").textContent = S.to ? S.to.code.split(",").join(" · ") : "";
    this.classList.remove("spin"); void this.offsetWidth; this.classList.add("spin"); route();
  });
  function route() {
    var r = $("#route"); $("#rA").textContent = S.from ? S.from.code.split(",")[0] : "···"; $("#rB").textContent = S.to ? S.to.code.split(",")[0] : "···";
    r.classList.toggle("on", !!(S.from && S.to));
  }
  (function fly() { /* avião desliza pela rota */
    var p = $("#rPath"), g = $("#rPlane"), sv = p.ownerSVGElement, W0 = 0, L = 1, t0 = performance.now();
    (function f(now) { var w = sv.clientWidth || 300; if (w !== W0) { W0 = w; sv.setAttribute("viewBox", "0 0 " + w + " 56"); p.setAttribute("d", "M6 50 Q" + w / 2 + " " + (w > 500 ? -22 : -10) + " " + (w - 6) + " 50"); L = p.getTotalLength(); } var k = ((now - t0) / 4200) % 1, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, pt = p.getPointAtLength(e * L), pt2 = p.getPointAtLength(Math.min(L, e * L + 1)); g.setAttribute("transform", "translate(" + pt.x + " " + pt.y + ") rotate(" + Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI + ")"); requestAnimationFrame(f); })(t0);
  })();

  /* ---------------------------------------------------------------- calendário */
  var cal = { mode: "dep", y: 0, m: 0 }, todayS = new Date().toISOString().slice(0, 10);
  function iso(y, m, d) { return y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0"); }
  function openCal(mode, btn) {
    closePops(); cal.mode = mode;
    var base = (mode === "ret" ? (S.ret || S.dates[0]) : S.dates[0]) || todayS; cal.y = +base.slice(0, 4); cal.m = +base.slice(5, 7) - 1;
    var c = $("#cal"); c.hidden = false; drawCal();
    var r = btn.getBoundingClientRect(), cr = $("#card").getBoundingClientRect();
    c.style.top = (r.bottom - cr.top + 8) + "px"; c.style.left = Math.max(12, Math.min(r.left - cr.left, cr.width - c.offsetWidth - 12)) + "px";
  }
  function drawCal() {
    var first = new Date(Date.UTC(cal.y, cal.m, 1)), days = new Date(Date.UTC(cal.y, cal.m + 1, 0)).getUTCDate(), off = (first.getUTCDay() + 6) % 7;
    var tt = first.toLocaleDateString(LOC[lang], { month: "long", year: "numeric", timeZone: "UTC" }); $("#calTitle").textContent = tt.charAt(0).toUpperCase() + tt.slice(1);
    var wd = []; for (var i = 0; i < 7; i++) wd.push(new Date(Date.UTC(2024, 0, 1 + i)).toLocaleDateString(LOC[lang], { weekday: "narrow", timeZone: "UTC" }));
    var h = wd.map(function (w) { return '<span class="wd">' + w + "</span>"; }).join("");
    for (i = 0; i < off; i++) h += "<span></span>";
    var maxD = new Date(Date.now() + 330 * 864e5).toISOString().slice(0, 10), minD = cal.mode === "ret" ? (S.dates[0] || todayS) : todayS;
    for (var d = 1; d <= days; d++) {
      var s = iso(cal.y, cal.m, d), dis = s < minD || s > maxD, sel = cal.mode === "dep" ? S.dates.indexOf(s) > -1 : S.ret === s, dep = cal.mode === "ret" && S.dates.indexOf(s) > -1;
      h += '<button type="button" class="day' + (sel ? " sel" : "") + (dep ? " dep" : "") + (s === todayS ? " today" : "") + '" data-d="' + s + '"' + (dis ? " disabled" : "") + ">" + d + "</button>";
    }
    $("#calGrid").innerHTML = h;
    $("#calInfo").textContent = cal.mode === "dep" ? T("cal.dep", { n: S.dates.length }) : T("cal.ret");
  }
  $("#cal").addEventListener("click", function (e) {
    e.stopPropagation();
    var n = e.target.closest("[data-nav]"); if (n) { cal.m += +n.getAttribute("data-nav"); if (cal.m < 0) { cal.m = 11; cal.y--; } if (cal.m > 11) { cal.m = 0; cal.y++; } drawCal(); return; }
    var b = e.target.closest(".day"); if (b && !b.disabled) {
      var s = b.getAttribute("data-d");
      if (cal.mode === "dep") { var i = S.dates.indexOf(s); if (i > -1) S.dates.splice(i, 1); else if (S.dates.length < 3) S.dates.push(s); else { S.dates.shift(); S.dates.push(s); } S.dates.sort(); if (S.ret && S.dates[0] && S.ret < S.dates[0]) S.ret = null; }
      else { S.ret = s; setTimeout(closePops, 180); }
      drawCal(); dateLabels();
    }
  });
  $("#calOk").addEventListener("click", function () { closePops(); if (cal.mode === "dep" && S.trip === "rt" && S.dates.length && !S.ret) openCal("ret", $("#retBtn")); });
  $("#depBtn").addEventListener("click", function (e) { e.stopPropagation(); openCal("dep", this); });
  $("#retBtn").addEventListener("click", function (e) { e.stopPropagation(); openCal("ret", this); });
  function dateLabels() {
    $("#depLbl").innerHTML = S.dates.length ? S.dates.map(function (d) { return '<i class="dchip">' + dshort(d) + "</i>"; }).join("") : '<span class="ph">' + T("f.pickDep") + "</span>";
    $("#retLbl").innerHTML = S.ret ? '<i class="dchip">' + dshort(S.ret) + "</i>" : '<span class="ph">' + T("f.pickRet") + "</span>";
  }

  /* ---------------------------------------------------------------- preferências */
  function chips() {
    $("#times").innerHTML = ["dawn", "morning", "afternoon", "night"].map(function (k) { return '<button type="button" class="chip' + (S.times.indexOf(k) > -1 ? " on" : "") + '" data-tm="' + k + '">' + T("t." + k) + "</button>"; }).join("");
    $("#stops").innerHTML = [0, 1, 2].map(function (k) { return '<button type="button" class="chip' + (S.stops === k ? " on" : "") + '" data-st="' + k + '">' + T("s." + k) + "</button>"; }).join("");
    $("#airs").innerHTML = '<button type="button" class="chip' + (!S.airs.length ? " on" : "") + '" data-ar="">' + T("a.any") + "</button>" + AIR.map(function (a) { return '<button type="button" class="chip' + (S.airs.indexOf(a[0]) > -1 ? " on" : "") + '" data-ar="' + a[0] + '">' + a[1] + "</button>"; }).join("");
  }
  D.addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    if (b.hasAttribute("data-tm")) { var k = b.getAttribute("data-tm"), i = S.times.indexOf(k); if (i > -1) S.times.splice(i, 1); else S.times.push(k); }
    else if (b.hasAttribute("data-st")) S.stops = +b.getAttribute("data-st");
    else if (b.hasAttribute("data-ar")) { var a = b.getAttribute("data-ar"); if (!a) S.airs = []; else { var j = S.airs.indexOf(a); if (j > -1) S.airs.splice(j, 1); else S.airs.push(a); } }
    chips();
  });
  var pR = $("#pRange"), pX = $("#pMax"), pN = $("#pMin");
  function num(v) { v = String(v).replace(/\D/g, ""); return v ? +v : null; }
  pR.addEventListener("input", function () { S.pMax = +pR.value; pX.value = pR.value; });
  pX.addEventListener("input", function () { S.pMax = num(pX.value); if (S.pMax) pR.value = Math.min(8000, S.pMax); });
  pN.addEventListener("input", function () { S.pMin = num(pN.value); });

  /* ---------------------------------------------------------------- enviar */
  function payload() {
    return { from: S.from && S.from.code, to: S.to && S.to.code, fromLabel: S.from && S.from.label, toLabel: S.to && S.to.label, trip: S.trip, dates: S.dates.slice(), ret: S.trip === "rt" ? S.ret : null,
      times: S.times.slice(), airlines: S.airs.slice(), stops: S.stops, cls: S.cls, adults: S.adults, priceMax: S.pMax, priceMin: S.pMin, tg: $("#tg").value.trim(), lang: lang };
  }
  function check(needTg) {
    var p = payload();
    if (!p.from) return "e.from"; if (!p.to || p.to === p.from) return "e.to"; if (!p.dates.length) return "e.dates";
    if (p.trip === "rt" && !p.ret) return "e.ret"; if (p.priceMin && p.priceMax && p.priceMin > p.priceMax) return "e.price";
    if (needTg && !/^@?[A-Za-z0-9_]{4,32}$/.test(p.tg)) return "e.tg";
    return null;
  }
  function err(k) { var e = $("#err"); e.textContent = k ? T(k) : ""; e.classList.toggle("on", !!k); }
  function busy(b, on) { b.disabled = on; b.classList.toggle("busy", on); }
  function post(path, body) {
    if (!API) return Promise.reject({ k: "e.off" });
    return fetch(API + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw { k: j && j.errors ? "e." + j.errors[0] : "e.net" }; return j; }); }, function () { throw { k: "e.net" }; });
  }
  $("#peek").addEventListener("click", function () {
    var c = check(false); err(c); if (c) return;
    var b = this; busy(b, true);
    post("/flights/search", payload()).then(function (j) { S.lastRes = j; showResults(j); }).catch(function (e) { err(I.pt[e.k] ? e.k : "e.net"); }).then(function () { busy(b, false); });
  });
  $("#go").addEventListener("click", function () {
    var c = check(true); err(c); if (c) return;
    var b = this; busy(b, true);
    post("/flights/alerts", payload()).then(function (j) { activate(j); }).catch(function (e) { err(I.pt[e.k] ? e.k : "e.net"); }).then(function () { busy(b, false); });
  });

  /* ---------------------------------------------------------------- ativação no Telegram */
  var poll = 0;
  function activate(j) {
    var p = $("#act"); p.hidden = false; $("#as2").classList.add("on"); $("#as3").classList.remove("on");
    var link = j.link || "#"; $("#tgLink").href = link;
    var q = $("#qr"); q.innerHTML = "";
    if (W.qrcode && j.link) { var qr = W.qrcode(0, "M"); qr.addData(j.link); qr.make(); q.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); }
    $("#actStatus").className = "status"; $("#actStatus span").textContent = T("a.wait");
    p.scrollIntoView({ behavior: "smooth", block: "center" });
    clearInterval(poll); var n = 0;
    poll = setInterval(function () {
      if (++n > 120) { clearInterval(poll); return; }
      fetch(API + "/flights/alerts/" + j.id).then(function (r) { return r.json(); }).then(function (s) {
        if (s.status === "active") { clearInterval(poll); $("#as3").classList.add("on"); $("#actStatus").className = "status ok"; $("#actStatus span").textContent = T("a.ok"); }
      }).catch(function () {});
    }, 3000);
  }

  /* ---------------------------------------------------------------- resultados */
  function hm(s) { return String(s || "").slice(-5); }
  function dur(m) { m = +m || 0; return Math.floor(m / 60) + "h" + String(m % 60).padStart(2, "0"); }
  function showResults(j) {
    var p = $("#res"); p.hidden = false;
    $("#resTitle").textContent = T("r.title", { d: dshort(j.date) });
    var g = $("#gfLink"); if (j.url) { g.href = j.url; g.hidden = false; } else g.hidden = true;
    var ins = j.insights, h = "";
    if (ins && ins.price_level) {
      var lv = ins.price_level, rng = ins.typical_price_range;
      h = '<div class="lvl ' + lv + '"><b>' + T("r." + (lv === "low" ? "low" : lv === "high" ? "high" : "typical")) + "</b>" + (rng ? "<span>" + T("r.range", { a: money(rng[0]), b: money(rng[1]) }) + "</span>" : "") +
        (rng ? '<div class="bar"><i style="left:' + Math.max(0, Math.min(100, ((ins.lowest_price - rng[0] * 0.7) / (rng[1] * 1.3 - rng[0] * 0.7)) * 100)) + '%"></i></div>' : "") + "</div>";
    }
    $("#ins").innerHTML = h;
    $("#fl").innerHTML = (j.flights || []).length ? j.flights.map(function (f, i) {
      return '<article class="fx" style="--d:' + i * 70 + 'ms">' + (f.logo ? '<img src="' + esc(f.logo) + '" alt="" loading="lazy">' : '<span class="nologo">✈</span>') +
        '<div class="fx-t"><b>' + esc(hm(f.depTime)) + " → " + esc(hm(f.arrTime)) + '</b><span>' + esc(f.airline) + "</span></div>" +
        '<div class="fx-m"><b>' + dur(f.duration) + "</b><span>" + esc(f.dep) + "–" + esc(f.arr) + "</span></div>" +
        '<div class="fx-m"><b>' + (f.stops ? T(f.stops === 1 ? "r.stop1" : "r.stops", { n: f.stops }) : T("r.direct")) + "</b><span>" + esc((f.layovers || []).map(function (l) { return l.id; }).join(", ")) + "</span></div>" +
        '<div class="fx-p">' + money(f.price) + "</div></article>";
    }).join("") : '<p class="none">' + T("r.none") + "</p>";
    p.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------------------------------------------------------------- início */
  if (!API) { $("#offline").hidden = false; D.body.classList.add("noapi"); }
  else fetch(API + "/health").then(function (r) { return r.json(); }).then(function (h) { if (!h.flights || !h.telegram) { $("#offline").hidden = false; } }).catch(function () { $("#offline").hidden = false; });
  applyLang(); route();
})();
