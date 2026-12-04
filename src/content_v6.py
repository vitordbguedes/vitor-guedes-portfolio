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
    return d
