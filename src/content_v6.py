# -*- coding: utf-8 -*-
# Camada v6: Agência Farol com IA generativa e resultados organizados em 3 atos.
import copy

FAROL = {
    "pt": "Cofundei a agência com mais sete colegas no primeiro semestre da faculdade: comunicação e marketing com IA generativa na operação inteira, da pesquisa de mercado ao conteúdo, copy, edição e dados. Estruturei posicionamento, modelo de operação e processo de entrega desde a fundação.",
    "en": "I co-founded the agency with seven classmates in our first semester of college: communication and marketing with generative AI across the whole operation, from market research to content, copy, editing and data. I built its positioning, operating model and delivery process from day one.",
    "es": "Cofundé la agencia con siete compañeros en el primer semestre de la carrera: comunicación y marketing con IA generativa en toda la operación, desde la investigación de mercado hasta el contenido, el copy, la edición y los datos. Estructuré el posicionamiento, el modelo operativo y el proceso de entrega desde la fundación.",
    "it": "Ho cofondato l'agenzia con sette compagni di corso nel primo semestre di università: comunicazione e marketing con IA generativa in tutta l'operatività, dalla ricerca di mercato ai contenuti, al copy, al montaggio e ai dati. Ho strutturato posizionamento, modello operativo e processo di consegna fin dalla fondazione.",
    "fr": "J'ai cofondé l'agence avec sept camarades dès le premier semestre de fac : communication et marketing avec l'IA générative sur toute l'opération, de l'étude de marché au contenu, au copywriting, au montage et aux données. J'ai structuré le positionnement, le modèle opérationnel et le processus de livraison dès la création.",
}
FAROL_TCC = {
    "pt": "Trabalho em grupo de 8 pessoas na <b>Agência Farol</b>, nossa agência de comunicação e marketing apoiada em IA generativa",
    "en": "Group work with 8 people at <b>Agência Farol</b>, our communication and marketing agency powered by generative AI",
    "es": "Trabajo en grupo de 8 personas en la <b>Agência Farol</b>, nuestra agencia de comunicación y marketing apoyada en IA generativa",
    "it": "Lavoro di gruppo con 8 persone in <b>Agência Farol</b>, la nostra agenzia di comunicazione e marketing basata sull'IA generativa",
    "fr": "Travail de groupe à 8 au sein de l'<b>Agência Farol</b>, notre agence de communication et de marketing appuyée sur l'IA générative",
}
ACTS = {
    "pt": [["Escala e eficiência", "Rollout nacional sem verba extra de mídia e o dobro de produtividade."],
           ["Reputação", "Social listening que virou o sentimento da marca."],
           ["Crescimento e produto", "Conteúdo que acelerou uma conta e um produto que personaliza a escolha."]],
    "en": [["Scale and efficiency", "A national rollout with no extra media spend, and twice the productivity."],
           ["Reputation", "Social listening that turned the brand's sentiment around."],
           ["Growth and product", "Content that accelerated an account, and a product that personalizes choice."]],
    "es": [["Escala y eficiencia", "Un rollout nacional sin inversión extra en medios y el doble de productividad."],
           ["Reputación", "Social listening que le dio la vuelta al sentimiento de la marca."],
           ["Crecimiento y producto", "Contenido que aceleró una cuenta y un producto que personaliza la elección."]],
    "it": [["Scala ed efficienza", "Un rollout nazionale senza budget media extra e il doppio della produttività."],
           ["Reputazione", "Social listening che ha ribaltato il sentiment del brand."],
           ["Crescita e prodotto", "Contenuti che hanno accelerato un account e un prodotto che personalizza la scelta."]],
    "fr": [["Échelle et efficacité", "Un déploiement national sans budget média supplémentaire, et une productivité doublée."],
           ["Réputation", "Un social listening qui a renversé le sentiment envers la marque."],
           ["Croissance et produit", "Des contenus qui ont accéléré un compte, et un produit qui personnalise le choix."]],
}

QZ = {
    "pt": {"qz.disc": "Minigame autoral · sem marca", "qz.play": "Jogar agora",
           "qz.what": "Nasceu como conceito de produto para uma marca de cápsulas: um motor que <b>reduz o risco de escolha do consumidor</b>. Aqui virou um minigame autoral, sem marca nenhuma: você responde e vê o seu café ser feito em 3D.",
           "qz.new": "Nesta versão: 3 ritmos (7, 13 e 20 perguntas), 12 sabores genéricos e a jornada do café em 3D, da plantação à xícara"},
    "en": {"qz.disc": "Original minigame · no brand", "qz.play": "Play now",
           "qz.what": "It started as a product concept for a capsule brand: an engine that <b>lowers the consumer's risk of choosing wrong</b>. Here it became an original minigame with no brand at all: you answer and watch your coffee being made in 3D.",
           "qz.new": "In this version: 3 paces (7, 13 and 20 questions), 12 generic flavors and the coffee journey in 3D, from farm to cup"},
    "es": {"qz.disc": "Minijuego propio · sin marca", "qz.play": "Jugar ahora",
           "qz.what": "Nació como concepto de producto para una marca de cápsulas: un motor que <b>reduce el riesgo de elección del consumidor</b>. Aquí se convirtió en un minijuego propio, sin ninguna marca: respondes y ves tu café prepararse en 3D.",
           "qz.new": "En esta versión: 3 ritmos (7, 13 y 20 preguntas), 12 sabores genéricos y el viaje del café en 3D, de la plantación a la taza"},
    "it": {"qz.disc": "Minigioco originale · senza marchio", "qz.play": "Gioca ora",
           "qz.what": "È nato come concept di prodotto per un brand di capsule: un motore che <b>riduce il rischio di scelta del consumatore</b>. Qui è diventato un minigioco originale, senza alcun marchio: rispondi e guardi il tuo caffè prendere forma in 3D.",
           "qz.new": "In questa versione: 3 ritmi (7, 13 e 20 domande), 12 gusti generici e il viaggio del caffè in 3D, dalla piantagione alla tazza"},
    "fr": {"qz.disc": "Mini-jeu original · sans marque", "qz.play": "Jouer maintenant",
           "qz.what": "Il est né comme concept produit pour une marque de capsules : un moteur qui <b>réduit le risque de choix du consommateur</b>. Ici, il est devenu un mini-jeu original, sans aucune marque : vous répondez et regardez votre café se préparer en 3D.",
           "qz.new": "Dans cette version : 3 rythmes (7, 13 et 20 questions), 12 saveurs génériques et le parcours du café en 3D, de la plantation à la tasse"},
}


FS_OPEN = {
    "pt": "Acessar a plataforma",
    "en": "Open the platform",
    "es": "Acceder a la plataforma",
    "it": "Apri la piattaforma",
    "fr": "Accéder à la plateforme",
}

RF_OPEN = {
    "pt": "Testar a plataforma",
    "en": "Try the platform",
    "es": "Probar la plataforma",
    "it": "Prova la piattaforma",
    "fr": "Essayer la plateforme",
}

ANT_OPEN = {
    "pt": "Abrir a plataforma",
    "en": "Open the platform",
    "es": "Abrir la plataforma",
    "it": "Apri la piattaforma",
    "fr": "Ouvrir la plateforme",
}

# Texto mais business, em 3 blocos (problema → como eu ajo → prova). Sem fatos novos.
COPY = {
    "pt": {
        "hero.desc": "Empresas perdem resultado quando marca, dados e operação não conversam. Eu conecto os três com estratégia e IA generativa. E respondo pelo número, do diagnóstico ao rollout.",
        "about.p1": "Sou profissional de marketing, brand strategy e operations. Começo sempre pelo negócio: entendo o problema, desenho a estratégia e construo a solução, muitas vezes com código e IA generativa, como product builder. E provo o resultado com dado.",
        "exp.lede": "Três operações, três tipos de problema: reputação em escala, consistência de marca e qualidade sob prazo. Em cada uma, respondi por escopo e decisão. O resultado está no número, com a fonte ao lado.",
        "cases.lede": "Cada case segue a mesma lógica de negócio: a situação, o que eu fiz e o resultado. Nada de número solto: todo dado vem com fonte e escopo.",
        "num.lede": "Três frentes de valor: escala com eficiência, reputação e crescimento. Cada número tem fonte e escopo declarados no case.",
        "pr.lede": "Quando a ferramenta certa não existe, eu construo. Especifico requisitos e regras de negócio, desenvolvo com Claude Code e Python, integro LLMs via API e publico em nuvem. A IA acelera a engenharia; a decisão de produto, a lógica de negócio e a validação ficam comigo.",
        "how.lede": "Seis princípios que guiam as minhas decisões. Cada um vem com uma prova concreta, não com adjetivo.",
        "sk.lede": "Estratégia, dados, IA e gestão no mesmo repertório. São as ferramentas que eu uso no dia a dia, e cada uma aparece em algum case ou projeto.",
        "lead.lede": "Liderança construída em paralelo à faculdade e ao trabalho: uma agência cofundada, um time de 30 pessoas, 10 convidados conduzidos. Sempre com escopo claro e crédito ao time.",
        "ct.lede": "Tem um desafio de marca, dados, IA, produto ou operação? Me chama. Respondo rápido em português, inglês ou espanhol.",
    },
    "en": {
        "hero.desc": "Companies lose results when brand, data and operations don't talk to each other. I connect the three with strategy and generative AI. And I own the number, from diagnosis to rollout.",
        "about.p1": "I work in marketing, brand strategy and operations. I always start from the business: I understand the problem, design the strategy and build the solution, often with code and generative AI, as a product builder. Then I prove the result with data.",
        "exp.lede": "Three operations, three kinds of problem: reputation at scale, brand consistency and quality under deadline. In each one I owned scope and decisions. The result is in the number, with the source next to it.",
        "cases.lede": "Every case follows the same business logic: the situation, what I did and the result. No loose numbers: every figure comes with its source and scope.",
        "num.lede": "Three fronts of value: scale with efficiency, reputation and growth. Every number has its source and scope stated in the case.",
        "pr.lede": "When the right tool doesn't exist, I build it. I specify requirements and business rules, develop with Claude Code and Python, integrate LLMs via API and deploy to the cloud. AI speeds up the engineering; product decisions, business logic and validation stay with me.",
        "how.lede": "Six principles that guide my decisions. Each one comes with concrete proof, not adjectives.",
        "sk.lede": "Strategy, data, AI and management in one toolkit. These are the tools I use every day, and each one shows up in a case or project.",
        "lead.lede": "Leadership built alongside college and work: a co-founded agency, a 30-person team, 10 guests managed. Always with clear scope and credit to the team.",
        "ct.lede": "Got a brand, data, AI, product or operations challenge? Reach out. I reply quickly in Portuguese, English or Spanish.",
    },
    "es": {
        "hero.desc": "Las empresas pierden resultados cuando marca, datos y operación no se hablan. Yo conecto los tres con estrategia e IA generativa. Y respondo por el número, del diagnóstico al rollout.",
        "about.p1": "Soy profesional de marketing, brand strategy y operations. Siempre empiezo por el negocio: entiendo el problema, diseño la estrategia y construyo la solución, muchas veces con código e IA generativa, como product builder. Y demuestro el resultado con datos.",
        "exp.lede": "Tres operaciones, tres tipos de problema: reputación a escala, consistencia de marca y calidad bajo plazo. En cada una respondí por el alcance y las decisiones. El resultado está en el número, con la fuente al lado.",
        "cases.lede": "Cada caso sigue la misma lógica de negocio: la situación, lo que hice y el resultado. Nada de números sueltos: cada dato viene con fuente y alcance.",
        "num.lede": "Tres frentes de valor: escala con eficiencia, reputación y crecimiento. Cada número tiene su fuente y alcance declarados en el caso.",
        "pr.lede": "Cuando la herramienta correcta no existe, la construyo. Especifico requisitos y reglas de negocio, desarrollo con Claude Code y Python, integro LLMs vía API y publico en la nube. La IA acelera la ingeniería; la decisión de producto, la lógica de negocio y la validación quedan en mis manos.",
        "how.lede": "Seis principios que guían mis decisiones. Cada uno viene con una prueba concreta, no con adjetivos.",
        "sk.lede": "Estrategia, datos, IA y gestión en un mismo repertorio. Son las herramientas que uso a diario, y cada una aparece en algún caso o proyecto.",
        "lead.lede": "Liderazgo construido en paralelo a la carrera y al trabajo: una agencia cofundada, un equipo de 30 personas, 10 invitados conducidos. Siempre con alcance claro y crédito al equipo.",
        "ct.lede": "¿Tienes un desafío de marca, datos, IA, producto u operación? Escríbeme. Respondo rápido en portugués, inglés o español.",
    },
    "it": {
        "hero.desc": "Le aziende perdono risultati quando brand, dati e operatività non si parlano. Io li collego con strategia e IA generativa. E rispondo del numero, dalla diagnosi al rollout.",
        "about.p1": "Mi occupo di marketing, brand strategy e operations. Parto sempre dal business: capisco il problema, disegno la strategia e costruisco la soluzione, spesso con codice e IA generativa, come product builder. E dimostro il risultato con i dati.",
        "exp.lede": "Tre realtà, tre tipi di problema: reputazione su larga scala, coerenza di brand e qualità sotto scadenza. In ognuna ho risposto di perimetro e decisioni. Il risultato è nel numero, con la fonte accanto.",
        "cases.lede": "Ogni case segue la stessa logica di business: la situazione, cosa ho fatto e il risultato. Nessun numero buttato lì: ogni dato ha fonte e perimetro.",
        "num.lede": "Tre fronti di valore: scala con efficienza, reputazione e crescita. Ogni numero ha fonte e perimetro dichiarati nel case.",
        "pr.lede": "Quando lo strumento giusto non esiste, lo costruisco. Definisco requisiti e regole di business, sviluppo con Claude Code e Python, integro LLM via API e pubblico in cloud. L'IA accelera l'ingegneria; decisioni di prodotto, logica di business e validazione restano a me.",
        "how.lede": "Sei principi che guidano le mie decisioni. Ognuno con una prova concreta, non con un aggettivo.",
        "sk.lede": "Strategia, dati, IA e gestione nello stesso repertorio. Sono gli strumenti che uso ogni giorno, e ognuno compare in un case o in un progetto.",
        "lead.lede": "Leadership costruita in parallelo all'università e al lavoro: un'agenzia cofondata, un team di 30 persone, 10 ospiti gestiti. Sempre con perimetro chiaro e merito al team.",
        "ct.lede": "Hai una sfida di brand, dati, IA, prodotto o operatività? Scrivimi. Rispondo in fretta in portoghese, inglese o spagnolo.",
    },
    "fr": {
        "hero.desc": "Les entreprises perdent en résultats quand marque, données et opérations ne se parlent pas. Je relie les trois avec stratégie et IA générative. Et je réponds du chiffre, du diagnostic au déploiement.",
        "about.p1": "Je travaille en marketing, brand strategy et operations. Je pars toujours du business : je comprends le problème, je conçois la stratégie et je construis la solution, souvent avec du code et de l'IA générative, en product builder. Puis je prouve le résultat par les données.",
        "exp.lede": "Trois structures, trois types de problème : réputation à grande échelle, cohérence de marque et qualité sous délai. Dans chacune, j'ai porté le périmètre et les décisions. Le résultat est dans le chiffre, avec la source à côté.",
        "cases.lede": "Chaque cas suit la même logique business : la situation, ce que j'ai fait et le résultat. Aucun chiffre isolé : chaque donnée a sa source et son périmètre.",
        "num.lede": "Trois leviers de valeur : l'échelle avec efficacité, la réputation et la croissance. Chaque chiffre a sa source et son périmètre indiqués dans le cas.",
        "pr.lede": "Quand le bon outil n'existe pas, je le construis. Je spécifie les besoins et les règles métier, je développe avec Claude Code et Python, j'intègre des LLM via API et je publie dans le cloud. L'IA accélère l'ingénierie ; les décisions produit, la logique métier et la validation restent entre mes mains.",
        "how.lede": "Six principes qui guident mes décisions. Chacun avec une preuve concrète, pas un adjectif.",
        "sk.lede": "Stratégie, données, IA et management dans une même boîte à outils. Ce sont les outils que j'utilise au quotidien, et chacun apparaît dans un cas ou un projet.",
        "lead.lede": "Un leadership construit en parallèle des études et du travail : une agence cofondée, une équipe de 30 personnes, 10 invités gérés. Toujours avec un périmètre clair et le mérite rendu à l'équipe.",
        "ct.lede": "Un défi de marque, de données, d'IA, de produit ou d'opérations ? Écrivez-moi. Je réponds vite en portugais, en anglais ou en espagnol.",
    },
}

def apply_v6(d, lang):
    d = dict(d)
    lead = copy.deepcopy(d["lead"])
    for row in lead:
        if row[0] == "Agência Farol":
            row[2] = FAROL[lang]
    d["lead"] = lead
    act = copy.deepcopy(d["c4.act"])
    act[2] = FAROL_TCC[lang]
    d["c4.act"] = act
    d["num.acts"] = ACTS[lang]
    q = QZ[lang]
    d.update({k: v for k, v in q.items() if k != "qz.new"})
    d["qz.list"] = list(d["qz.list"]) + [q["qz.new"]]
    d["fs.open"] = FS_OPEN[lang]
    d["rf.open"] = RF_OPEN[lang]
    d["ant.open"] = ANT_OPEN[lang]
    d.update(COPY[lang])
    return d
