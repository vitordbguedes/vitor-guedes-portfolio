# -*- coding: utf-8 -*-
# Camada v5: "sobre mim" mais business (marketing + tech), cursos adaptados por país e textos da Vesper.

V5 = {
    "pt": {
        "about.p1": "Sou profissional de marketing, brand strategy e operations, com tecnologia no centro do meu trabalho: coding, IA generativa e construção de produtos digitais como product builder. Começo sempre pelo negócio: entendo o problema, desenho a estratégia, construo a solução e provo o resultado com dado.",
        "pet.aria": "Vesper, a pantera do site", "pet.pet": "Carinho", "pet.play": "Brincar", "pet.feed": "Alimentar", "pet.sing": "Cantar", "pet.hide": "Guardar a Vesper",
        "pet.hi": "oi, eu sou a Vesper ✦", "pet.meow": "miau", "pet.purr": "prrr", "pet.yum": "nham nham", "pet.lines": ["slay ✦", "icônica, eu sei", "it girl do portfólio", "pose de capa de revista", "me dá um petisco?"],
    },
    "en": {
        "about.p1": "I work in marketing, brand strategy and operations, with technology at the core of what I do: coding, generative AI and building digital products as a product builder. I always start from the business: I understand the problem, design the strategy, build the solution and prove the result with data.",
        "pet.aria": "Vesper, the site's panther", "pet.pet": "Pet", "pet.play": "Play", "pet.feed": "Feed", "pet.sing": "Sing", "pet.hide": "Tuck Vesper away",
        "pet.hi": "hi, I'm Vesper ✦", "pet.meow": "meow", "pet.purr": "prrr", "pet.yum": "nom nom", "pet.lines": ["slay ✦", "iconic, I know", "the portfolio's it girl", "magazine cover pose", "treat, please?"],
    },
    "es": {
        "about.p1": "Soy profesional de marketing, brand strategy y operations, con la tecnología en el centro de mi trabajo: coding, IA generativa y construcción de productos digitales como product builder. Siempre empiezo por el negocio: entiendo el problema, diseño la estrategia, construyo la solución y demuestro el resultado con datos.",
        "edu.deg": "Grado en Publicidad y Relaciones Públicas",
        "pet.aria": "Vesper, la pantera del sitio", "pet.pet": "Mimos", "pet.play": "Jugar", "pet.feed": "Comida", "pet.sing": "Cantar", "pet.hide": "Guardar a Vesper",
        "pet.hi": "hola, soy Vesper ✦", "pet.meow": "miau", "pet.purr": "prrr", "pet.yum": "ñam ñam", "pet.lines": ["slay ✦", "icónica, lo sé", "la it girl del portafolio", "pose de portada", "¿un premio?"],
    },
    "it": {
        "about.p1": "Sono un professionista del marketing, della brand strategy e delle operations, con la tecnologia al centro del mio lavoro: coding, IA generativa e sviluppo di prodotti digitali come product builder. Parto sempre dal business: capisco il problema, disegno la strategia, costruisco la soluzione e dimostro il risultato con i dati.",
        "edu.deg": "Laurea triennale in Scienze della Comunicazione — Pubblicità e Marketing",
        "pet.aria": "Vesper, la pantera del sito", "pet.pet": "Coccole", "pet.play": "Gioca", "pet.feed": "Pappa", "pet.sing": "Canta", "pet.hide": "Nascondi Vesper",
        "pet.hi": "ciao, sono Vesper ✦", "pet.meow": "miao", "pet.purr": "prrr", "pet.yum": "gnam gnam", "pet.lines": ["slay ✦", "iconica, lo so", "la it girl del portfolio", "posa da copertina", "un premietto?"],
    },
    "fr": {
        "about.p1": "Je suis un professionnel du marketing, de la brand strategy et des operations, avec la tech au cœur de mon travail : coding, IA générative et création de produits digitaux en tant que product builder. Je pars toujours du business : je comprends le problème, je conçois la stratégie, je construis la solution et je prouve le résultat par les données.",
        "edu.deg": "Licence Information-Communication — parcours Publicité et Marketing",
        "pet.aria": "Vesper, la panthère du site", "pet.pet": "Câlin", "pet.play": "Jouer", "pet.feed": "Nourrir", "pet.sing": "Chanter", "pet.hide": "Ranger Vesper",
        "pet.hi": "salut, moi c'est Vesper ✦", "pet.meow": "miaou", "pet.purr": "prrr", "pet.yum": "miam miam", "pet.lines": ["slay ✦", "iconique, je sais", "l'it girl du portfolio", "pose de couverture", "une friandise ?"],
    },
}


def apply_v5(d, lang):
    d.update(V5[lang])
    return d
