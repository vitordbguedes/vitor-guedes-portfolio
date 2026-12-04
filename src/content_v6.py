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
    return d
