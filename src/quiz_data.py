# -*- coding: utf-8 -*-
# Quiz de cápsulas (minigame sem marca): textos nas 5 línguas.
# A lógica (efeito de cada resposta, sabores, cenas 3D) fica em assets/js/quiz.js.

UI = {
    "pt": {"title": "Quiz de Cápsulas", "kicker": "minigame · sem marca", "lede": "Responda rápido e veja seu café ser feito enquanto descobrimos a cápsula com a sua cara.",
           "choose": "Escolha o seu ritmo", "rec": "Recomendado", "q": "perguntas", "start": "Começar",
           "of": "de", "back": "Voltar", "close": "Fechar", "thinking": "Provando as combinações…",
           "yours": "A sua cápsula", "match": "de combinação", "also": "Também combina com você", "why": "Por que combina",
           "again": "Jogar de novo", "full": "Fazer o completo", "note": "Sabores genéricos criados para este jogo. Nenhuma marca envolvida.",
           "r_int": ["intensidade suave", "intensidade equilibrada", "intensidade marcante"], "r_sweet": ["pouco doce", "doçura na medida", "bem doce"],
           "r_milk": ["sem leite", "com um toque de leite", "cremoso, com bastante leite"], "r_night": "boa para a noite", "r_notes": "notas de"},
    "en": {"title": "Capsule Quiz", "kicker": "minigame · no brand", "lede": "Answer fast and watch your coffee being made while we find the capsule that matches you.",
           "choose": "Pick your pace", "rec": "Recommended", "q": "questions", "start": "Start",
           "of": "of", "back": "Back", "close": "Close", "thinking": "Tasting the combinations…",
           "yours": "Your capsule", "match": "match", "also": "Also a match", "why": "Why it fits",
           "again": "Play again", "full": "Take the full quiz", "note": "Generic flavors made for this game. No brand involved.",
           "r_int": ["mild intensity", "balanced intensity", "bold intensity"], "r_sweet": ["barely sweet", "just sweet enough", "really sweet"],
           "r_milk": ["no milk", "a touch of milk", "creamy, plenty of milk"], "r_night": "fine for the evening", "r_notes": "notes of"},
    "es": {"title": "Quiz de Cápsulas", "kicker": "minijuego · sin marca", "lede": "Responde rápido y mira cómo se prepara tu café mientras descubrimos la cápsula que va contigo.",
           "choose": "Elige tu ritmo", "rec": "Recomendado", "q": "preguntas", "start": "Empezar",
           "of": "de", "back": "Atrás", "close": "Cerrar", "thinking": "Probando las combinaciones…",
           "yours": "Tu cápsula", "match": "de afinidad", "also": "También va contigo", "why": "Por qué encaja",
           "again": "Jugar otra vez", "full": "Hacer el completo", "note": "Sabores genéricos creados para este juego. Sin ninguna marca.",
           "r_int": ["intensidad suave", "intensidad equilibrada", "intensidad marcada"], "r_sweet": ["poco dulce", "dulzor justo", "bien dulce"],
           "r_milk": ["sin leche", "con un toque de leche", "cremoso, con mucha leche"], "r_night": "apto para la noche", "r_notes": "notas de"},
    "it": {"title": "Quiz delle Capsule", "kicker": "minigioco · senza marchio", "lede": "Rispondi in fretta e guarda il tuo caffè prendere forma mentre scopriamo la capsula giusta per te.",
           "choose": "Scegli il tuo ritmo", "rec": "Consigliato", "q": "domande", "start": "Inizia",
           "of": "di", "back": "Indietro", "close": "Chiudi", "thinking": "Assaggio le combinazioni…",
           "yours": "La tua capsula", "match": "di affinità", "also": "Ti piacerà anche", "why": "Perché fa per te",
           "again": "Gioca ancora", "full": "Fai il completo", "note": "Gusti generici creati per questo gioco. Nessun marchio coinvolto.",
           "r_int": ["intensità delicata", "intensità equilibrata", "intensità decisa"], "r_sweet": ["poco dolce", "dolcezza giusta", "molto dolce"],
           "r_milk": ["senza latte", "con un tocco di latte", "cremoso, con molto latte"], "r_night": "adatto alla sera", "r_notes": "note di"},
    "fr": {"title": "Quiz des Capsules", "kicker": "mini-jeu · sans marque", "lede": "Répondez vite et regardez votre café se préparer pendant qu'on trouve la capsule qui vous ressemble.",
           "choose": "Choisissez votre rythme", "rec": "Recommandé", "q": "questions", "start": "Commencer",
           "of": "sur", "back": "Retour", "close": "Fermer", "thinking": "On goûte les combinaisons…",
           "yours": "Votre capsule", "match": "d'affinité", "also": "Vous aimerez aussi", "why": "Pourquoi elle vous va",
           "again": "Rejouer", "full": "Faire le complet", "note": "Saveurs génériques créées pour ce jeu. Aucune marque impliquée.",
           "r_int": ["intensité douce", "intensité équilibrée", "intensité marquée"], "r_sweet": ["peu sucré", "juste assez sucré", "bien sucré"],
           "r_milk": ["sans lait", "une touche de lait", "crémeux, beaucoup de lait"], "r_night": "parfait pour le soir", "r_notes": "notes de"},
}

MODES = {
    "pt": [["Rápido", "7 perguntas", "Do preparo em casa à primeira xícara."], ["Médio", "13 perguntas", "Da prateleira da loja até a sua cozinha."], ["Completo", "20 perguntas", "Da plantação do grão até o último gole."]],
    "en": [["Quick", "7 questions", "From brewing at home to the first cup."], ["Medium", "13 questions", "From the store shelf to your kitchen."], ["Full", "20 questions", "From the coffee farm to the last sip."]],
    "es": [["Rápido", "7 preguntas", "De la preparación en casa a la primera taza."], ["Medio", "13 preguntas", "De la estantería de la tienda a tu cocina."], ["Completo", "20 preguntas", "De la plantación del grano al último sorbo."]],
    "it": [["Veloce", "7 domande", "Dalla preparazione a casa alla prima tazza."], ["Medio", "13 domande", "Dallo scaffale del negozio alla tua cucina."], ["Completo", "20 domande", "Dalla piantagione all'ultimo sorso."]],
    "fr": [["Rapide", "7 questions", "De la préparation à la maison à la première tasse."], ["Moyen", "13 questions", "Du rayon du magasin à votre cuisine."], ["Complet", "20 questions", "De la plantation du grain à la dernière gorgée."]],
}

BEAT_KEYS = ["seed", "grow", "flower", "ripe", "harvest", "dry", "sacks", "truck", "roast", "grind", "fill", "seal", "pack",
             "shelf", "pick", "checkout", "carry", "home", "open", "choose", "insert", "heat", "extract", "crema", "milk", "serve", "result"]
BEATS = {
    "pt": ["Plantio", "O pé cresce", "Floração", "Frutos maduros", "Colheita", "Secagem ao sol", "Grãos ensacados", "Transporte", "Torra", "Moagem", "Enchendo as cápsulas", "Lacre", "Na caixa",
           "Na prateleira", "A caixa escolhida", "No caixa", "Indo pra casa", "Chegou em casa", "Abrindo a caixa", "A cápsula do dia", "Na máquina", "Aquecendo", "Extração", "Crema", "Toque de leite", "Servido", "Seu sabor"],
    "en": ["Planting", "The plant grows", "Flowering", "Ripe cherries", "Harvest", "Sun drying", "Beans in sacks", "Shipping", "Roasting", "Grinding", "Filling the capsules", "Sealing", "Boxed",
           "On the shelf", "The chosen box", "Checkout", "Heading home", "Home at last", "Opening the box", "Capsule of the day", "Into the machine", "Heating up", "Extraction", "Crema", "A touch of milk", "Served", "Your flavor"],
    "es": ["Siembra", "La planta crece", "Floración", "Frutos maduros", "Cosecha", "Secado al sol", "Granos en sacos", "Transporte", "Tueste", "Molienda", "Llenando las cápsulas", "Sellado", "En la caja",
           "En la estantería", "La caja elegida", "En caja", "Rumbo a casa", "Ya en casa", "Abriendo la caja", "La cápsula del día", "En la máquina", "Calentando", "Extracción", "Crema", "Toque de leche", "Servido", "Tu sabor"],
    "it": ["Semina", "La pianta cresce", "Fioritura", "Frutti maturi", "Raccolta", "Essiccazione al sole", "Chicchi nei sacchi", "Trasporto", "Tostatura", "Macinatura", "Riempimento capsule", "Sigillatura", "Nella scatola",
           "Sullo scaffale", "La scatola scelta", "Alla cassa", "Verso casa", "Finalmente a casa", "Apertura della scatola", "La capsula del giorno", "Nella macchina", "Riscaldamento", "Estrazione", "Crema", "Un tocco di latte", "Servito", "Il tuo gusto"],
    "fr": ["Plantation", "La plante grandit", "Floraison", "Cerises mûres", "Récolte", "Séchage au soleil", "Grains en sacs", "Transport", "Torréfaction", "Mouture", "Remplissage des capsules", "Scellage", "En boîte",
           "En rayon", "La boîte choisie", "En caisse", "Direction la maison", "Enfin à la maison", "Ouverture de la boîte", "La capsule du jour", "Dans la machine", "Chauffe", "Extraction", "Crema", "Une touche de lait", "Servi", "Votre saveur"],
}

FLAVOR_IDS = ["espresso", "classico", "descafeinado", "cappuccino", "latte", "mocha", "chocolate", "docedeleite", "caramelo", "avela", "pistache", "baunilha"]
FLAVORS = {
    "pt": [["Espresso", "Curto, intenso e torrado. Para quem quer energia no primeiro gole."], ["Café Clássico", "Equilibrado e longo, com fundo levemente caramelizado."], ["Descafeinado", "Todo o sabor do café, sem a cafeína. Vale a qualquer hora."],
           ["Cappuccino", "Café com leite vaporizado e espuma alta."], ["Latte", "Suave e leitoso, para tomar devagar."], ["Mocha", "Café e chocolate na mesma xícara."], ["Chocolate", "Cremoso e doce, sem café nenhum."],
           ["Doce de Leite", "Caramelizado, cremoso e com cara de sobremesa."], ["Caramelo", "Café com calda de caramelo e final amanteigado."], ["Avelã", "Tostado e amendoado, com doçura na medida."], ["Pistache", "Cremoso, levemente salgado e amendoado."], ["Baunilha", "Floral e doce, com café suave por baixo."]],
    "en": [["Espresso", "Short, intense and roasty. Energy from the first sip."], ["Classic Coffee", "Balanced and long, with a light caramel finish."], ["Decaf", "All the coffee flavor, none of the caffeine. Any time of day."],
           ["Cappuccino", "Coffee with steamed milk and a tall foam."], ["Latte", "Mild and milky, made to sip slowly."], ["Mocha", "Coffee and chocolate in one cup."], ["Chocolate", "Creamy and sweet, no coffee at all."],
           ["Dulce de Leche", "Caramelized, creamy, dessert in a cup."], ["Caramel", "Coffee with caramel syrup and a buttery finish."], ["Hazelnut", "Toasty and nutty, sweet in the right measure."], ["Pistachio", "Creamy, slightly salty and nutty."], ["Vanilla", "Floral and sweet over a mild coffee."]],
    "es": [["Espresso", "Corto, intenso y tostado. Energía desde el primer sorbo."], ["Café Clásico", "Equilibrado y largo, con un final ligeramente caramelizado."], ["Descafeinado", "Todo el sabor del café, sin la cafeína. A cualquier hora."],
           ["Cappuccino", "Café con leche vaporizada y mucha espuma."], ["Latte", "Suave y lechoso, para tomar despacio."], ["Mocha", "Café y chocolate en la misma taza."], ["Chocolate", "Cremoso y dulce, sin nada de café."],
           ["Dulce de Leche", "Caramelizado, cremoso y con aire de postre."], ["Caramelo", "Café con sirope de caramelo y final mantecoso."], ["Avellana", "Tostado y con notas de frutos secos, dulzor justo."], ["Pistacho", "Cremoso, apenas salado y con notas de frutos secos."], ["Vainilla", "Floral y dulce, con un café suave debajo."]],
    "it": [["Espresso", "Corto, intenso e tostato. Energia dal primo sorso."], ["Caffè Classico", "Equilibrato e lungo, con un finale leggermente caramellato."], ["Decaffeinato", "Tutto il gusto del caffè, senza caffeina. A qualsiasi ora."],
           ["Cappuccino", "Caffè con latte montato e schiuma alta."], ["Latte", "Delicato e lattoso, da bere con calma."], ["Mocaccino", "Caffè e cioccolato nella stessa tazza."], ["Cioccolato", "Cremoso e dolce, senza caffè."],
           ["Dulce de Leche", "Caramellato, cremoso, un dessert in tazza."], ["Caramello", "Caffè con sciroppo di caramello e finale burroso."], ["Nocciola", "Tostato e nocciolato, dolcezza giusta."], ["Pistacchio", "Cremoso, leggermente salato e nocciolato."], ["Vaniglia", "Floreale e dolce, su un caffè delicato."]],
    "fr": [["Espresso", "Court, intense et torréfié. De l'énergie dès la première gorgée."], ["Café Classique", "Équilibré et allongé, avec une fin légèrement caramélisée."], ["Décaféiné", "Tout le goût du café, sans la caféine. À toute heure."],
           ["Cappuccino", "Café, lait chauffé à la vapeur et mousse généreuse."], ["Latte", "Doux et lacté, à savourer lentement."], ["Moka", "Café et chocolat dans la même tasse."], ["Chocolat", "Crémeux et sucré, sans café."],
           ["Confiture de lait", "Caramélisée, crémeuse, un dessert en tasse."], ["Caramel", "Café au sirop de caramel, finale beurrée."], ["Noisette", "Toasté et noisetté, sucré juste ce qu'il faut."], ["Pistache", "Crémeux, légèrement salé et noisetté."], ["Vanille", "Floral et sucré, sur un café doux."]],
}

NOTES = {
    "pt": {"chocolate": "chocolate", "caramel": "caramelo", "nutty": "castanhas", "vanilla": "baunilha", "roast": "torra", "foam": "espuma"},
    "en": {"chocolate": "chocolate", "caramel": "caramel", "nutty": "nuts", "vanilla": "vanilla", "roast": "roast", "foam": "foam"},
    "es": {"chocolate": "chocolate", "caramel": "caramelo", "nutty": "frutos secos", "vanilla": "vainilla", "roast": "tueste", "foam": "espuma"},
    "it": {"chocolate": "cioccolato", "caramel": "caramello", "nutty": "frutta secca", "vanilla": "vaniglia", "roast": "tostatura", "foam": "schiuma"},
    "fr": {"chocolate": "chocolat", "caramel": "caramel", "nutty": "fruits secs", "vanilla": "vanille", "roast": "torréfaction", "foam": "mousse"},
}

# 20 perguntas na ordem do jogo: o rápido usa as 7 primeiras, o médio as 13 primeiras, o completo todas.
QUESTIONS = {
    "pt": [
        ["Seu café ideal começa com…", ["Café puro", "Café com leite", "Chocolate", "Um pouco de cada"]],
        ["Intensidade que te acorda", ["Bem suave", "Equilibrada", "Forte", "Muito forte"]],
        ["Quanto de doce?", ["Sem açúcar", "Um toque", "Doce", "Bem doce"]],
        ["Quando você mais toma café?", ["De manhã", "À tarde", "À noite", "O dia todo"]],
        ["Na sobremesa, você escolhe…", ["Chocolate", "Caramelo", "Castanhas", "Baunilha"]],
        ["Tamanho da xícara", ["Curtinho", "Médio", "Caneca grande"]],
        ["E a cafeína?", ["Quero energia", "Tanto faz", "Prefiro sem"]],
        ["Textura preferida", ["Encorpada", "Aveludada", "Leve", "Cremosa com espuma"]],
        ["Seu café fica melhor com…", ["Nada, puro", "Leite vaporizado", "Muita espuma", "Uma calda"]],
        ["Dia corrido. Você…", ["Toma um curto e segue", "Faz uma pausa cremosa", "Se dá um doce de recompensa"]],
        ["Amargor", ["Fujo dele", "Aceito um pouco", "Gosto", "Quanto mais, melhor"]],
        ["Quente ou gelado?", ["Sempre quente", "Gelado no calor", "Tanto faz"]],
        ["Você é de…", ["Pedir o clássico de sempre", "Experimentar sabores novos", "Depende do humor"]],
        ["Chocolate favorito", ["Amargo 70%", "Ao leite", "Branco", "Com avelã"]],
        ["Castanha preferida", ["Amêndoa", "Pistache", "Avelã", "Nenhuma"]],
        ["Na padaria, você pede…", ["Pingado", "Expresso", "Cappuccino", "Chocolate quente"]],
        ["Aroma que te acorda", ["Café torrando", "Baunilha", "Caramelo", "Cacau"]],
        ["Depois do almoço", ["Expresso curtinho", "Algo docinho", "Nada de cafeína"]],
        ["Seu domingo ideal", ["Preguiça e cobertor", "Energia total", "Café da tarde de vó"]],
        ["Se o seu café fosse uma música", ["Rock pesado", "Pop chiclete", "Bossa nova", "Lo-fi para estudar"]],
    ],
    "en": [
        ["Your ideal coffee starts with…", ["Black coffee", "Coffee with milk", "Chocolate", "A bit of everything"]],
        ["The intensity that wakes you up", ["Very mild", "Balanced", "Strong", "Very strong"]],
        ["How sweet?", ["No sugar", "A touch", "Sweet", "Very sweet"]],
        ["When do you drink coffee most?", ["Morning", "Afternoon", "Evening", "All day"]],
        ["For dessert you pick…", ["Chocolate", "Caramel", "Nuts", "Vanilla"]],
        ["Cup size", ["Short", "Medium", "Big mug"]],
        ["What about caffeine?", ["I want energy", "Either way", "I'd rather skip it"]],
        ["Favorite texture", ["Full-bodied", "Velvety", "Light", "Creamy with foam"]],
        ["Your coffee is better with…", ["Nothing, just black", "Steamed milk", "Lots of foam", "A syrup"]],
        ["Busy day. You…", ["Grab a short one and go", "Take a creamy break", "Reward yourself with something sweet"]],
        ["Bitterness", ["I avoid it", "A little is fine", "I like it", "The more the better"]],
        ["Hot or iced?", ["Always hot", "Iced when it's warm", "Either way"]],
        ["You're the type who…", ["Orders the usual", "Tries new flavors", "Goes with the mood"]],
        ["Favorite chocolate", ["70% dark", "Milk", "White", "With hazelnut"]],
        ["Favorite nut", ["Almond", "Pistachio", "Hazelnut", "None"]],
        ["At the bakery you order…", ["Coffee with a splash of milk", "Espresso", "Cappuccino", "Hot chocolate"]],
        ["The smell that wakes you up", ["Roasting coffee", "Vanilla", "Caramel", "Cocoa"]],
        ["After lunch", ["A short espresso", "Something sweet", "No caffeine"]],
        ["Your ideal Sunday", ["Lazy, under a blanket", "Full energy", "Grandma's afternoon coffee"]],
        ["If your coffee were a song", ["Heavy rock", "Bubblegum pop", "Bossa nova", "Lo-fi to study"]],
    ],
    "es": [
        ["Tu café ideal empieza con…", ["Café solo", "Café con leche", "Chocolate", "Un poco de todo"]],
        ["La intensidad que te despierta", ["Muy suave", "Equilibrada", "Fuerte", "Muy fuerte"]],
        ["¿Qué tan dulce?", ["Sin azúcar", "Un toque", "Dulce", "Muy dulce"]],
        ["¿Cuándo tomas más café?", ["Por la mañana", "Por la tarde", "Por la noche", "Todo el día"]],
        ["De postre eliges…", ["Chocolate", "Caramelo", "Frutos secos", "Vainilla"]],
        ["Tamaño de la taza", ["Cortito", "Mediano", "Taza grande"]],
        ["¿Y la cafeína?", ["Quiero energía", "Me da igual", "Prefiero sin"]],
        ["Textura favorita", ["Con cuerpo", "Aterciopelada", "Ligera", "Cremosa con espuma"]],
        ["Tu café queda mejor con…", ["Nada, solo", "Leche vaporizada", "Mucha espuma", "Un sirope"]],
        ["Día ajetreado. Tú…", ["Tomas uno corto y sigues", "Haces una pausa cremosa", "Te premias con algo dulce"]],
        ["Amargor", ["Lo evito", "Acepto un poco", "Me gusta", "Cuanto más, mejor"]],
        ["¿Caliente o frío?", ["Siempre caliente", "Frío cuando hace calor", "Me da igual"]],
        ["Eres de…", ["Pedir lo de siempre", "Probar sabores nuevos", "Según el humor"]],
        ["Chocolate favorito", ["Amargo 70%", "Con leche", "Blanco", "Con avellanas"]],
        ["Fruto seco favorito", ["Almendra", "Pistacho", "Avellana", "Ninguno"]],
        ["En la cafetería pides…", ["Cortado", "Espresso", "Cappuccino", "Chocolate caliente"]],
        ["El aroma que te despierta", ["Café tostándose", "Vainilla", "Caramelo", "Cacao"]],
        ["Después de comer", ["Un espresso cortito", "Algo dulce", "Nada de cafeína"]],
        ["Tu domingo ideal", ["Pereza y manta", "Energía total", "Merienda en casa de la abuela"]],
        ["Si tu café fuera una canción", ["Rock pesado", "Pop chicle", "Bossa nova", "Lo-fi para estudiar"]],
    ],
    "it": [
        ["Il tuo caffè ideale inizia con…", ["Caffè nero", "Caffè e latte", "Cioccolato", "Un po' di tutto"]],
        ["L'intensità che ti sveglia", ["Molto delicata", "Equilibrata", "Forte", "Fortissima"]],
        ["Quanto dolce?", ["Senza zucchero", "Un tocco", "Dolce", "Molto dolce"]],
        ["Quando bevi più caffè?", ["Di mattina", "Di pomeriggio", "Di sera", "Tutto il giorno"]],
        ["Come dessert scegli…", ["Cioccolato", "Caramello", "Frutta secca", "Vaniglia"]],
        ["Dimensione della tazza", ["Corto", "Medio", "Tazza grande"]],
        ["E la caffeina?", ["Voglio energia", "È uguale", "Preferisco senza"]],
        ["Consistenza preferita", ["Corposa", "Vellutata", "Leggera", "Cremosa con schiuma"]],
        ["Il tuo caffè è meglio con…", ["Niente, liscio", "Latte montato", "Tanta schiuma", "Uno sciroppo"]],
        ["Giornata piena. Tu…", ["Prendi un corto e via", "Ti concedi una pausa cremosa", "Ti premi con qualcosa di dolce"]],
        ["Amaro", ["Lo evito", "Un po' va bene", "Mi piace", "Più è, meglio è"]],
        ["Caldo o freddo?", ["Sempre caldo", "Freddo quando fa caldo", "È uguale"]],
        ["Sei il tipo che…", ["Ordina il solito", "Prova gusti nuovi", "Segue l'umore"]],
        ["Cioccolato preferito", ["Fondente 70%", "Al latte", "Bianco", "Alla nocciola"]],
        ["Frutta secca preferita", ["Mandorla", "Pistacchio", "Nocciola", "Nessuna"]],
        ["Al bar ordini…", ["Caffè macchiato", "Espresso", "Cappuccino", "Cioccolata calda"]],
        ["Il profumo che ti sveglia", ["Caffè in tostatura", "Vaniglia", "Caramello", "Cacao"]],
        ["Dopo pranzo", ["Un espresso corto", "Qualcosa di dolce", "Niente caffeina"]],
        ["La tua domenica ideale", ["Pigrizia e coperta", "Energia al massimo", "Merenda dalla nonna"]],
        ["Se il tuo caffè fosse una canzone", ["Rock pesante", "Pop zuccheroso", "Bossa nova", "Lo-fi per studiare"]],
    ],
    "fr": [
        ["Votre café idéal commence par…", ["Café noir", "Café au lait", "Chocolat", "Un peu de tout"]],
        ["L'intensité qui vous réveille", ["Très douce", "Équilibrée", "Forte", "Très forte"]],
        ["Sucré comment ?", ["Sans sucre", "Une touche", "Sucré", "Très sucré"]],
        ["Quand buvez-vous le plus de café ?", ["Le matin", "L'après-midi", "Le soir", "Toute la journée"]],
        ["Au dessert, vous choisissez…", ["Chocolat", "Caramel", "Fruits secs", "Vanille"]],
        ["Taille de la tasse", ["Court", "Moyen", "Grand mug"]],
        ["Et la caféine ?", ["Je veux de l'énergie", "Peu importe", "Plutôt sans"]],
        ["Texture préférée", ["Corsée", "Veloutée", "Légère", "Crémeuse avec mousse"]],
        ["Votre café est meilleur avec…", ["Rien, noir", "Lait chauffé", "Beaucoup de mousse", "Un sirop"]],
        ["Journée chargée. Vous…", ["Prenez un court et filez", "Faites une pause crémeuse", "Vous offrez une douceur"]],
        ["Amertume", ["Je l'évite", "Un peu, ça va", "J'aime", "Plus c'est fort, mieux c'est"]],
        ["Chaud ou glacé ?", ["Toujours chaud", "Glacé quand il fait chaud", "Peu importe"]],
        ["Vous êtes plutôt…", ["Le classique de toujours", "Nouvelles saveurs", "Selon l'humeur"]],
        ["Chocolat préféré", ["Noir 70 %", "Au lait", "Blanc", "Aux noisettes"]],
        ["Fruit sec préféré", ["Amande", "Pistache", "Noisette", "Aucun"]],
        ["Au café, vous commandez…", ["Noisette", "Espresso", "Cappuccino", "Chocolat chaud"]],
        ["L'odeur qui vous réveille", ["Café qui torréfie", "Vanille", "Caramel", "Cacao"]],
        ["Après le déjeuner", ["Un espresso court", "Quelque chose de sucré", "Pas de caféine"]],
        ["Votre dimanche idéal", ["Paresse sous la couette", "Énergie à fond", "Goûter chez mamie"]],
        ["Si votre café était une chanson", ["Rock lourd", "Pop bonbon", "Bossa nova", "Lo-fi pour réviser"]],
    ],
}


def build():
    langs = ["pt", "en", "es", "it", "fr"]
    data = {}
    for l in langs:
        data[l] = {"ui": UI[l], "modes": MODES[l], "beats": dict(zip(BEAT_KEYS, BEATS[l])),
                   "flavors": dict(zip(FLAVOR_IDS, FLAVORS[l])), "notes": NOTES[l], "questions": QUESTIONS[l]}
    # conferência: mesmas chaves e mesmos tamanhos em todas as línguas
    ref = data["pt"]
    for l in langs[1:]:
        d = data[l]
        assert set(d["ui"]) == set(ref["ui"]), (l, set(d["ui"]) ^ set(ref["ui"]))
        assert len(BEATS[l]) == len(BEAT_KEYS), l
        assert len(FLAVORS[l]) == len(FLAVOR_IDS), l
        assert len(d["questions"]) == 20, l
        for i, (q, r) in enumerate(zip(d["questions"], ref["questions"])):
            assert len(q[1]) == len(r[1]), (l, i)
    return data
