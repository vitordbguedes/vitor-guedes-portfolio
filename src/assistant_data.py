# -*- coding: utf-8 -*-
"""Assistente do portfólio (Bit): textos da interface e banco de perguntas prontas nas 5 línguas.

Regras: só fatos que já estão no portfólio ou que o Vitor confirmou. Nada de "monitor", "tutor",
"trainee", "São Paulo", "português nativo" (PT), Cold Crew, nomes de clientes da Camila.
Smart Fit sempre com "60 pontos percentuais". Links: [texto](url); "#quiz" abre o minigame.
"""

LANGS = ["pt", "en", "es", "it", "fr"]
MAIL = "vitordbguedes@gmail.com"
LI = "https://www.linkedin.com/in/vitormbguedes"
WA = "https://wa.me/5571981937734"

UI = {
    "pt": {
        "name": "Bit", "role": "Assistente do portfólio", "open": "Conversar com o Bit, o assistente do portfólio", "close": "Fechar",
        "hi": "Oi! Eu sou o **Bit**, o assistente deste portfólio. Pergunte qualquer coisa sobre o Vitor: trabalho, cases, resultados, projetos, música e curiosidades.",
        "nudge": "Pergunte sobre o Vitor", "ph": "Pergunte sobre o Vitor…", "send": "Enviar", "think": "pensando",
        "no": "Essa foge do meu assunto: eu só falo sobre o Vitor, o trabalho e os projetos dele. Que tal uma destas?",
        "unknown": "Essa eu não sei responder com certeza. Vale perguntar direto para ele pelo [e-mail](mailto:" + MAIL + ").",
        "err": "Não consegui responder agora. Tenta uma das perguntas prontas.",
        "limit": "Por hoje deu de perguntas daqui. Fale direto com o Vitor pelo [e-mail](mailto:" + MAIL + ").",
        "more": "Você também pode perguntar", "note": "Respostas a partir do portfólio. Podem conter erros.", "reset": "Recomeçar", "all": "Ver perguntas",
    },
    "en": {
        "name": "Bit", "role": "Portfolio assistant", "open": "Chat with Bit, the portfolio assistant", "close": "Close",
        "hi": "Hi! I'm **Bit**, this portfolio's assistant. Ask me anything about Vitor: work, cases, results, projects, music and fun facts.",
        "nudge": "Ask about Vitor", "ph": "Ask about Vitor…", "send": "Send", "think": "thinking",
        "no": "That's outside my lane: I only talk about Vitor, his work and his projects. How about one of these?",
        "unknown": "I can't answer that one for sure. Best to ask him directly by [email](mailto:" + MAIL + ").",
        "err": "I couldn't answer right now. Try one of the ready questions.",
        "limit": "That's enough questions from here for today. Reach Vitor directly by [email](mailto:" + MAIL + ").",
        "more": "You can also ask", "note": "Answers based on the portfolio. They may contain mistakes.", "reset": "Start over", "all": "See questions",
    },
    "es": {
        "name": "Bit", "role": "Asistente del portafolio", "open": "Hablar con Bit, el asistente del portafolio", "close": "Cerrar",
        "hi": "¡Hola! Soy **Bit**, el asistente de este portafolio. Pregúntame lo que quieras sobre Vitor: trabajo, casos, resultados, proyectos, música y curiosidades.",
        "nudge": "Pregunta sobre Vitor", "ph": "Pregunta sobre Vitor…", "send": "Enviar", "think": "pensando",
        "no": "Eso se sale de mi tema: solo hablo de Vitor, su trabajo y sus proyectos. ¿Qué tal una de estas?",
        "unknown": "Esa no la sé con certeza. Mejor pregúntale directamente por [correo](mailto:" + MAIL + ").",
        "err": "No pude responder ahora. Prueba una de las preguntas listas.",
        "limit": "Por hoy ya son muchas preguntas desde aquí. Habla directo con Vitor por [correo](mailto:" + MAIL + ").",
        "more": "También puedes preguntar", "note": "Respuestas basadas en el portafolio. Pueden contener errores.", "reset": "Empezar de nuevo", "all": "Ver preguntas",
    },
    "it": {
        "name": "Bit", "role": "Assistente del portfolio", "open": "Parla con Bit, l'assistente del portfolio", "close": "Chiudi",
        "hi": "Ciao! Sono **Bit**, l'assistente di questo portfolio. Chiedimi tutto su Vitor: lavoro, case, risultati, progetti, musica e curiosità.",
        "nudge": "Chiedi di Vitor", "ph": "Chiedi qualcosa su Vitor…", "send": "Invia", "think": "sto pensando",
        "no": "Questo esce dal mio campo: parlo solo di Vitor, del suo lavoro e dei suoi progetti. Che ne dici di una di queste?",
        "unknown": "Su questo non ho una risposta certa. Meglio chiederlo a lui via [email](mailto:" + MAIL + ").",
        "err": "Non sono riuscito a rispondere ora. Prova una delle domande pronte.",
        "limit": "Per oggi le domande da qui sono finite. Scrivi direttamente a Vitor via [email](mailto:" + MAIL + ").",
        "more": "Puoi anche chiedere", "note": "Risposte basate sul portfolio. Possono contenere errori.", "reset": "Ricomincia", "all": "Vedi domande",
    },
    "fr": {
        "name": "Bit", "role": "Assistant du portfolio", "open": "Discuter avec Bit, l'assistant du portfolio", "close": "Fermer",
        "hi": "Salut ! Je suis **Bit**, l'assistant de ce portfolio. Posez-moi toutes vos questions sur Vitor : travail, cas, résultats, projets, musique et anecdotes.",
        "nudge": "Une question sur Vitor ?", "ph": "Une question sur Vitor…", "send": "Envoyer", "think": "je réfléchis",
        "no": "Ça sort de mon sujet : je ne parle que de Vitor, de son travail et de ses projets. Et si vous essayiez l'une de celles-ci ?",
        "unknown": "Je ne peux pas répondre à coup sûr. Le mieux est de lui écrire par [e-mail](mailto:" + MAIL + ").",
        "err": "Je n'ai pas pu répondre pour l'instant. Essayez une des questions prêtes.",
        "limit": "Assez de questions d'ici pour aujourd'hui. Écrivez directement à Vitor par [e-mail](mailto:" + MAIL + ").",
        "more": "Vous pouvez aussi demander", "note": "Réponses basées sur le portfolio. Elles peuvent contenir des erreurs.", "reset": "Recommencer", "all": "Voir les questions",
    },
}

CATS = [
    ("about", {"pt": "Sobre", "en": "About", "es": "Sobre él", "it": "Chi è", "fr": "Profil"}),
    ("cases", {"pt": "Cases e números", "en": "Cases & numbers", "es": "Casos y números", "it": "Case e numeri", "fr": "Cas et chiffres"}),
    ("projects", {"pt": "Projetos", "en": "Projects", "es": "Proyectos", "it": "Progetti", "fr": "Projets"}),
    ("me", {"pt": "Gostos e curiosidades", "en": "Tastes & fun facts", "es": "Gustos y curiosidades", "it": "Gusti e curiosità", "fr": "Goûts et anecdotes"}),
    ("contact", {"pt": "Contato", "en": "Contact", "es": "Contacto", "it": "Contatti", "fr": "Contact"}),
]

# Cada item: id, categoria, {lang: (pergunta, resposta, palavras-chave)}
BANK = [
    ("who", "about", {
        "pt": ("Quem é o Vitor?", "O Vitor é profissional de **marketing, brand strategy e operations**, com tecnologia no centro do trabalho: coding, IA generativa e construção de produtos digitais. Ele começa sempre pelo negócio: entende o problema, desenha a estratégia, constrói a solução e prova o resultado com dado.", ["quem e", "quem é", "sobre ele", "apresenta", "perfil", "resumo", "quem voce", "fale sobre"]),
        "en": ("Who is Vitor?", "Vitor is a **marketing, brand strategy and operations** professional with technology at the core of his work: coding, generative AI and building digital products. He always starts from the business: he understands the problem, designs the strategy, builds the solution and proves the result with data.", ["who is", "about him", "introduce", "profile", "summary", "tell me about"]),
        "es": ("¿Quién es Vitor?", "Vitor es profesional de **marketing, brand strategy y operations**, con la tecnología en el centro de su trabajo: coding, IA generativa y construcción de productos digitales. Siempre empieza por el negocio: entiende el problema, diseña la estrategia, construye la solución y demuestra el resultado con datos.", ["quien es", "quién es", "sobre el", "presenta", "perfil", "resumen", "hablame de"]),
        "it": ("Chi è Vitor?", "Vitor è un professionista di **marketing, brand strategy e operations**, con la tecnologia al centro del suo lavoro: coding, IA generativa e creazione di prodotti digitali. Parte sempre dal business: capisce il problema, disegna la strategia, costruisce la soluzione e dimostra il risultato con i dati.", ["chi e", "chi è", "su di lui", "presenta", "profilo", "riassunto", "parlami di"]),
        "fr": ("Qui est Vitor ?", "Vitor est un professionnel du **marketing, de la brand strategy et des operations**, avec la technologie au cœur de son travail : coding, IA générative et création de produits numériques. Il part toujours du business : il comprend le problème, conçoit la stratégie, construit la solution et prouve le résultat avec des données.", ["qui est", "sur lui", "presente", "présente", "profil", "resume", "résumé", "parle moi de"]),
    }),
    ("now", "about", {
        "pt": ("O que ele faz hoje?", "Desde julho de 2026, ele está na **Camila Marketing, Branding e Comunicação**, em brand strategy, atendimento e planejamento. Conduz de ponta a ponta 3 contas ao mesmo tempo, com cerca de 60 ativos de performance por mês, e usa IA generativa no workflow, inclusive com uma ferramenta própria de referências criativas.", ["hoje", "atual", "trabalha", "emprego", "cargo", "faz hoje", "ocupacao", "ocupação"]),
        "en": ("What does he do now?", "Since July 2026 he has been at **Camila Marketing, Branding e Comunicação**, in brand strategy, account management and planning. He runs 3 accounts end to end at the same time, with around 60 performance assets a month, and uses generative AI in his workflow, including a creative references tool he built himself.", ["now", "current", "currently", "job", "works", "position", "role today"]),
        "es": ("¿Qué hace hoy?", "Desde julio de 2026 está en **Camila Marketing, Branding e Comunicação**, en brand strategy, atención al cliente y planificación. Lleva de punta a punta 3 cuentas a la vez, con unos 60 activos de performance al mes, y usa IA generativa en su flujo de trabajo, incluida una herramienta propia de referencias creativas.", ["hoy", "actual", "trabaja", "empleo", "cargo", "ahora"]),
        "it": ("Cosa fa oggi?", "Da luglio 2026 lavora in **Camila Marketing, Branding e Comunicação**, in brand strategy, account management e pianificazione. Segue end-to-end 3 account in parallelo, con circa 60 asset di performance al mese, e usa l'IA generativa nel suo workflow, anche con uno strumento di riferimenti creativi creato da lui.", ["oggi", "attuale", "lavora", "lavoro", "ruolo", "adesso"]),
        "fr": ("Que fait-il aujourd'hui ?", "Depuis juillet 2026, il est chez **Camila Marketing, Branding e Comunicação**, en brand strategy, gestion de compte et planification. Il pilote de bout en bout 3 comptes en parallèle, avec environ 60 contenus de performance par mois, et utilise l'IA générative dans son workflow, y compris un outil de références créatives qu'il a lui-même créé.", ["aujourd", "actuel", "travaille", "emploi", "poste", "maintenant"]),
    }),
    ("exp", "about", {
        "pt": ("Onde ele já trabalhou?", "Em três operações: **Camila Marketing** (desde 07/2026, brand strategy, atendimento e planejamento), **Elife** (04/2024 a 01/2025, estágio em CRM, com social listening para 8 marcas do ecossistema Smart Fit e Bio Ritmo) e **Agência Hoom Interativa** (12/2023 a 12/2024, estágio em coordenação de projetos e copywriting). Em paralelo, cofundou a Agência Farol.", ["experiencia", "experiência", "trabalhou", "empresas", "carreira", "elife", "hoom", "estagio", "estágio", "curriculo", "currículo", "trajetoria", "trajetória"]),
        "en": ("Where has he worked?", "In three operations: **Camila Marketing** (since 07/2026, brand strategy, account management and planning), **Elife** (04/2024 to 01/2025, CRM intern, doing social listening for 8 brands in the Smart Fit and Bio Ritmo ecosystem) and **Agência Hoom Interativa** (12/2023 to 12/2024, project coordination and copywriting intern). Alongside that, he co-founded Agência Farol.", ["experience", "worked", "companies", "career", "elife", "hoom", "internship", "resume", "background"]),
        "es": ("¿Dónde ha trabajado?", "En tres operaciones: **Camila Marketing** (desde 07/2026, brand strategy, atención al cliente y planificación), **Elife** (04/2024 a 01/2025, práctica en CRM, con social listening para 8 marcas del ecosistema Smart Fit y Bio Ritmo) y **Agência Hoom Interativa** (12/2023 a 12/2024, práctica en coordinación de proyectos y copywriting). En paralelo, cofundó la Agência Farol.", ["experiencia", "trabajado", "empresas", "carrera", "elife", "hoom", "practica", "práctica", "curriculum", "trayectoria"]),
        "it": ("Dove ha lavorato?", "In tre realtà: **Camila Marketing** (da 07/2026, brand strategy, account management e pianificazione), **Elife** (04/2024 a 01/2025, stage in CRM, con social listening per 8 brand dell'ecosistema Smart Fit e Bio Ritmo) e **Agência Hoom Interativa** (12/2023 a 12/2024, stage in project coordination e copywriting). In parallelo ha cofondato l'Agência Farol.", ["esperienza", "lavorato", "aziende", "carriera", "elife", "hoom", "stage", "curriculum", "percorso"]),
        "fr": ("Où a-t-il travaillé ?", "Dans trois structures : **Camila Marketing** (depuis 07/2026, brand strategy, gestion de compte et planification), **Elife** (04/2024 à 01/2025, stage en CRM, avec du social listening pour 8 marques de l'écosystème Smart Fit et Bio Ritmo) et **Agência Hoom Interativa** (12/2023 à 12/2024, stage en coordination de projets et copywriting). En parallèle, il a cofondé l'Agência Farol.", ["experience", "expérience", "travaille", "entreprises", "carriere", "carrière", "elife", "hoom", "stage", "cv", "parcours"]),
    }),
    ("edu", "about", {
        "pt": ("Qual a formação dele?", "Bacharel em Comunicação Social, Publicidade e Propaganda, pelo Centro Universitário Jorge Amado (UNIJORGE), formado em novembro de 2026, com **TCC nota 10 e distinção**. Ele também foi aprovado com bolsa por mérito acadêmico para Major em Marketing em duas instituições dos Estados Unidos e tem certificações em liderança, comportamento do consumidor, marketing digital, Excel e Power BI.", ["formacao", "formação", "faculdade", "curso", "estudou", "graduacao", "graduação", "tcc", "universidade", "diploma", "certifica", "bolsa"]),
        "en": ("What's his education?", "B.A. in Communications, Advertising and Marketing, from Centro Universitário Jorge Amado (UNIJORGE), graduated in November 2026, with a **capstone graded 10/10 with distinction**. He was also admitted with academic merit scholarships to a Marketing major at two US institutions, and holds certifications in leadership, consumer behavior, digital marketing, Excel and Power BI.", ["education", "degree", "college", "university", "studied", "graduat", "capstone", "certific", "scholarship"]),
        "es": ("¿Qué estudió?", "Grado en Publicidad y Relaciones Públicas por el Centro Universitário Jorge Amado (UNIJORGE), graduado en noviembre de 2026, con **tesis calificada con 10/10 y distinción**. También fue admitido con beca por mérito académico en un Major en Marketing en dos instituciones de Estados Unidos y tiene certificaciones en liderazgo, comportamiento del consumidor, marketing digital, Excel y Power BI.", ["formacion", "formación", "estudio", "estudió", "estudios", "universidad", "carrera universitaria", "grado", "tesis", "certifica", "beca"]),
        "it": ("Che formazione ha?", "Laurea triennale in Scienze della Comunicazione, Pubblicità e Marketing, al Centro Universitário Jorge Amado (UNIJORGE), conseguita a novembre 2026 con **tesi 10/10 con lode**. È stato anche ammesso con borsa di studio per merito accademico a un Major in Marketing in due istituzioni degli Stati Uniti e ha certificazioni in leadership, comportamento del consumatore, marketing digitale, Excel e Power BI.", ["formazione", "studiato", "studi", "universita", "università", "laurea", "tesi", "certifica", "borsa"]),
        "fr": ("Quelle est sa formation ?", "Licence Information-Communication, parcours Publicité et Marketing, au Centro Universitário Jorge Amado (UNIJORGE), diplômé en novembre 2026, avec un **mémoire noté 10/10 avec mention**. Il a aussi été admis avec une bourse au mérite académique en Major Marketing dans deux établissements aux États-Unis, et il est certifié en leadership, comportement du consommateur, marketing digital, Excel et Power BI.", ["formation", "etudes", "études", "etudie", "étudié", "universite", "université", "diplome", "diplôme", "licence", "memoire", "mémoire", "certifi", "bourse"]),
    }),
    ("langs", "about", {
        "pt": ("Que idiomas ele fala?", "Além do português, ele fala **inglês C2** (100% no EF English Test), espanhol B1, francês A1 e italiano A1.", ["idioma", "ingles", "inglês", "lingua", "língua", "espanhol", "frances", "francês", "italiano"]),
        "en": ("What languages does he speak?", "Portuguese is his native language. He also speaks **English at C2** (100% on the EF English Test), Spanish at B1, French at A1 and Italian at A1.", ["language", "english", "spanish", "french", "italian", "speak", "fluent"]),
        "es": ("¿Qué idiomas habla?", "Su lengua materna es el portugués. También habla **inglés C2** (100% en el EF English Test), español B1, francés A1 e italiano A1.", ["idioma", "ingles", "inglés", "lengua", "español", "frances", "francés", "italiano", "habla"]),
        "it": ("Che lingue parla?", "È madrelingua portoghese. Parla anche **inglese C2** (100% all'EF English Test), spagnolo B1, francese A1 e italiano A1.", ["lingue", "lingua", "inglese", "spagnolo", "francese", "italiano", "parla"]),
        "fr": ("Quelles langues parle-t-il ?", "Le portugais est sa langue maternelle. Il parle aussi **anglais niveau C2** (100 % à l'EF English Test), espagnol B1, français A1 et italien A1.", ["langue", "anglais", "espagnol", "francais", "français", "italien", "parle"]),
    }),
    ("skills", "about", {
        "pt": ("Quais são as principais skills?", "São quatro frentes: **Strategy & Marketing** (brand strategy, planejamento de comunicação e mídia, consumer insights, CRM, social listening, copywriting), **AI & Product** (produtos com IA generativa, Claude Code, engenharia de prompt, LLMs via API, agentes, n8n), **Data & Tech** (Python, SQL, FastAPI, PostgreSQL, React, GitHub Actions, Power BI) e **Management & Business** (coordenação de projetos, stakeholders, business case, KPIs, Scrum e Kanban).", ["skill", "habilidade", "competencia", "competência", "ferramenta", "sabe", "python", "sql", "stack", "tecnologia", "hard skill", "soft skill"]),
        "en": ("What are his main skills?", "Four areas: **Strategy & Marketing** (brand strategy, communication and media planning, consumer insights, CRM, social listening, copywriting), **AI & Product** (generative AI products, Claude Code, prompt engineering, LLMs via API, agents, n8n), **Data & Tech** (Python, SQL, FastAPI, PostgreSQL, React, GitHub Actions, Power BI) and **Management & Business** (project coordination, stakeholders, business cases, KPIs, Scrum and Kanban).", ["skill", "abilities", "competenc", "tools", "know", "python", "sql", "stack", "tech"]),
        "es": ("¿Cuáles son sus principales skills?", "Son cuatro frentes: **Strategy & Marketing** (brand strategy, planificación de comunicación y medios, consumer insights, CRM, social listening, copywriting), **AI & Product** (productos con IA generativa, Claude Code, ingeniería de prompts, LLMs vía API, agentes, n8n), **Data & Tech** (Python, SQL, FastAPI, PostgreSQL, React, GitHub Actions, Power BI) y **Management & Business** (coordinación de proyectos, stakeholders, business case, KPIs, Scrum y Kanban).", ["skill", "habilidad", "competencia", "herramienta", "sabe", "python", "sql", "stack", "tecnologia", "tecnología"]),
        "it": ("Quali sono le sue skill principali?", "Quattro aree: **Strategy & Marketing** (brand strategy, pianificazione di comunicazione e media, consumer insight, CRM, social listening, copywriting), **AI & Product** (prodotti con IA generativa, Claude Code, prompt engineering, LLM via API, agenti, n8n), **Data & Tech** (Python, SQL, FastAPI, PostgreSQL, React, GitHub Actions, Power BI) e **Management & Business** (project coordination, stakeholder, business case, KPI, Scrum e Kanban).", ["skill", "competenz", "abilita", "abilità", "strumenti", "sa fare", "python", "sql", "stack", "tecnologi"]),
        "fr": ("Quelles sont ses compétences clés ?", "Quatre axes : **Strategy & Marketing** (brand strategy, planification de la communication et des médias, consumer insights, CRM, social listening, copywriting), **AI & Product** (produits à base d'IA générative, Claude Code, prompt engineering, LLM via API, agents, n8n), **Data & Tech** (Python, SQL, FastAPI, PostgreSQL, React, GitHub Actions, Power BI) et **Management & Business** (coordination de projets, parties prenantes, business case, KPI, Scrum et Kanban).", ["competence", "compétence", "skill", "outils", "sait", "python", "sql", "stack", "techno"]),
    }),
    ("hire", "about", {
        "pt": ("Por que contratar o Vitor?", "Porque ele junta leitura de negócio e execução. Na Elife, transformou uma crise de reputação em rollout nacional em **762 academias**, com queda de **60 pontos percentuais** na detração e R$ 0 de mídia incremental. Ele também constrói produto: o FlightS e o Projeto ANT saíram da especificação para o código com IA. E assume o problema de ponta a ponta, mesmo quando está fora do escopo dele.", ["contratar", "contrata", "por que ele", "diferencial", "vale a pena", "destaque", "ponto forte", "pontos fortes", "vaga"]),
        "en": ("Why hire Vitor?", "Because he combines business judgment with execution. At Elife he turned a reputation crisis into a national rollout across **762 gyms**, cutting detraction by **60 percentage points** with zero incremental media spend. He also builds product: FlightS and Project ANT went from spec to code with AI. And he owns problems end to end, even outside his scope.", ["hire", "why him", "why vitor", "stand out", "strength", "worth", "role", "fit"]),
        "es": ("¿Por qué contratar a Vitor?", "Porque combina lectura de negocio y ejecución. En Elife convirtió una crisis de reputación en un rollout nacional en **762 gimnasios**, con una caída de **60 puntos porcentuales** en la detracción y cero inversión incremental en medios. También construye producto: FlightS y el Proyecto ANT pasaron de la especificación al código con IA. Y se hace cargo del problema de punta a punta, incluso fuera de su alcance.", ["contratar", "por que el", "por qué él", "diferencial", "destaca", "fortaleza", "vale la pena", "vacante"]),
        "it": ("Perché assumere Vitor?", "Perché unisce lettura del business ed esecuzione. In Elife ha trasformato una crisi di reputazione in un rollout nazionale in **762 palestre**, con un calo di **60 punti percentuali** della detrazione e zero investimento media aggiuntivo. Costruisce anche prodotti: FlightS e il Progetto ANT sono passati dalla specifica al codice con l'IA. E prende in carico i problemi end-to-end, anche fuori dal suo perimetro.", ["assumere", "perche lui", "perché lui", "punti di forza", "si distingue", "vale la pena", "posizione"]),
        "fr": ("Pourquoi recruter Vitor ?", "Parce qu'il allie lecture business et exécution. Chez Elife, il a transformé une crise de réputation en déploiement national dans **762 salles**, avec une baisse de **60 points de pourcentage** de la détraction et zéro investissement média supplémentaire. Il construit aussi des produits : FlightS et le Projet ANT sont passés de la spécification au code avec l'IA. Et il prend les problèmes en main de bout en bout, même hors de son périmètre.", ["recruter", "embaucher", "pourquoi lui", "points forts", "se distingue", "atout", "poste"]),
    }),
    ("smartfit", "cases", {
        "pt": ("Como foi o case Smart Fit?", "Durante as **Olimpíadas de Paris 2024**, a detração da Smart Fit no social listening chegou a 80%. Lendo as menções, o Vitor viu que não era insatisfação com a academia: era aluno querendo ver os Jogos na unidade. Ele montou um business case de customer experience usando as TVs que já existiam. Resultado: rollout em **762 academias**, detração de 80% para menos de 20% (**60 pontos percentuais**), ~90% de sentimento positivo, produtividade dobrada e **R$ 0** de mídia incremental.", ["smart fit", "smartfit", "olimpiada", "olimpíada", "paris", "academia", "detracao", "detração", "762"]),
        "en": ("How did the Smart Fit case go?", "During the **Paris 2024 Olympics**, Smart Fit's detraction in social listening hit 80%. Reading the mentions, Vitor saw it wasn't dissatisfaction with the gym: members wanted to watch the Games inside the units. He built a customer experience business case using the TVs already installed. Result: rollout across **762 gyms**, detraction from 80% to under 20% (**60 percentage points**), ~90% positive sentiment, doubled productivity and **zero** incremental media spend.", ["smart fit", "smartfit", "olympic", "paris", "gym", "detraction", "762"]),
        "es": ("¿Cómo fue el caso Smart Fit?", "Durante los **Juegos Olímpicos de París 2024**, la detracción de Smart Fit en el social listening llegó al 80%. Leyendo las menciones, Vitor vio que no era insatisfacción con el gimnasio: los alumnos querían ver los Juegos en la sede. Armó un business case de customer experience con las TVs que ya existían. Resultado: rollout en **762 gimnasios**, detracción del 80% a menos del 20% (**60 puntos porcentuales**), ~90% de sentimiento positivo, productividad duplicada y **cero** inversión incremental en medios.", ["smart fit", "smartfit", "olimpic", "olímpic", "paris", "parís", "gimnasio", "detraccion", "detracción", "762"]),
        "it": ("Com'è andato il case Smart Fit?", "Durante le **Olimpiadi di Parigi 2024**, la detrazione di Smart Fit nel social listening è arrivata all'80%. Leggendo le menzioni, Vitor ha capito che non era insoddisfazione per la palestra: gli iscritti volevano vedere i Giochi nelle sedi. Ha costruito un business case di customer experience con le TV già presenti. Risultato: rollout in **762 palestre**, detrazione dall'80% a meno del 20% (**60 punti percentuali**), ~90% di sentiment positivo, produttività raddoppiata e **zero** investimento media aggiuntivo.", ["smart fit", "smartfit", "olimpiad", "parigi", "palestr", "detrazione", "762"]),
        "fr": ("Comment s'est passé le cas Smart Fit ?", "Pendant les **Jeux olympiques de Paris 2024**, la détraction de Smart Fit en social listening a atteint 80 %. En lisant les mentions, Vitor a vu que ce n'était pas de l'insatisfaction envers la salle : les adhérents voulaient regarder les Jeux sur place. Il a monté un business case de customer experience avec les écrans déjà installés. Résultat : déploiement dans **762 salles**, détraction de 80 % à moins de 20 % (**60 points de pourcentage**), ~90 % de sentiment positif, productivité doublée et **zéro** investissement média supplémentaire.", ["smart fit", "smartfit", "olympi", "paris", "salle", "detraction", "détraction", "762"]),
    }),
    ("mcd", "cases", {
        "pt": ("E o case McDonald's × GRAMMYs?", "A Sabrina Carpenter, com 6 indicações ao GRAMMY, contou que guardava a primeira ida ao McDonald's para depois de ganhar o prêmio. O fandom se mobilizou e a marca virou personagem da conversa sem dizer nada. A conta era **de fora do escopo do time dele**, mas o Vitor identificou a janela de **trendjacking**, avaliou o risco de brand safety e levou 3 caminhos. **100% das respostas foram aprovadas no primeiro envio**, sem retrabalho e sem repercussão negativa.", ["mcdonald", "mc donald", "mequi", "sabrina", "grammy", "trendjacking", "big mac"]),
        "en": ("And the McDonald's × GRAMMYs case?", "Sabrina Carpenter, with 6 GRAMMY nominations, said she was saving her first trip to McDonald's for after she won. The fandom mobilized and the brand became part of the story without saying a word. The account was **outside his team's scope**, but Vitor spotted the **trendjacking** window, assessed the brand safety risk and brought 3 options. **100% of the replies were approved on first submission**, with no rework and no backlash.", ["mcdonald", "mc donald", "sabrina", "grammy", "trendjacking", "big mac"]),
        "es": ("¿Y el caso McDonald's × GRAMMYs?", "Sabrina Carpenter, con 6 nominaciones al GRAMMY, contó que guardaba su primera visita a McDonald's para después de ganar el premio. El fandom se movilizó y la marca se volvió parte de la conversación sin decir nada. La cuenta estaba **fuera del alcance de su equipo**, pero Vitor detectó la ventana de **trendjacking**, evaluó el riesgo de brand safety y llevó 3 caminos. **El 100% de las respuestas se aprobó en el primer envío**, sin retrabajo y sin repercusión negativa.", ["mcdonald", "mc donald", "sabrina", "grammy", "trendjacking", "big mac"]),
        "it": ("E il case McDonald's × GRAMMY?", "Sabrina Carpenter, con 6 nomination ai GRAMMY, ha raccontato che teneva la prima visita da McDonald's per dopo la vittoria. Il fandom si è mobilitato e il brand è diventato parte della conversazione senza dire nulla. L'account era **fuori dal perimetro del suo team**, ma Vitor ha colto la finestra di **trendjacking**, ha valutato il rischio di brand safety e ha proposto 3 strade. **Il 100% delle risposte è stato approvato al primo invio**, senza rilavorazioni né ripercussioni negative.", ["mcdonald", "mc donald", "sabrina", "grammy", "trendjacking", "big mac"]),
        "fr": ("Et le cas McDonald's × GRAMMYs ?", "Sabrina Carpenter, 6 fois nommée aux GRAMMYs, a raconté qu'elle gardait sa première visite chez McDonald's pour après sa victoire. Le fandom s'est mobilisé et la marque est devenue un personnage de la conversation sans rien dire. Le compte était **hors du périmètre de son équipe**, mais Vitor a repéré la fenêtre de **trendjacking**, évalué le risque de brand safety et proposé 3 pistes. **100 % des réponses ont été validées dès le premier envoi**, sans retouche ni retombée négative.", ["mcdonald", "mc donald", "sabrina", "grammy", "trendjacking", "big mac"]),
    }),
    ("growth", "cases", {
        "pt": ("Que resultados ele entregou na agência?", "Em uma das contas da Camila Marketing, de julho a setembro de 2026, ele padronizou o feed e a rotina de analytics. Resultado: **alcance +213%** (de 3,1 mil para 9,7 mil contas por mês), **interações +698%** e visualizações +68%.", ["agencia", "agência", "alcance", "feed", "213", "interacoes", "interações", "conteudo", "conteúdo", "redes sociais", "instagram"]),
        "en": ("What results did he deliver at the agency?", "On one of Camila Marketing's accounts, from July to September 2026, he standardized the feed and the analytics routine. Result: **reach +213%** (from 3.1k to 9.7k accounts a month), **interactions +698%** and views +68%.", ["agency", "reach", "feed", "213", "interactions", "content", "social media", "instagram", "camila"]),
        "es": ("¿Qué resultados entregó en la agencia?", "En una de las cuentas de Camila Marketing, de julio a septiembre de 2026, estandarizó el feed y la rutina de analytics. Resultado: **alcance +213%** (de 3,1 mil a 9,7 mil cuentas al mes), **interacciones +698%** y visualizaciones +68%.", ["agencia", "alcance", "feed", "213", "interacciones", "contenido", "redes sociales", "instagram", "camila"]),
        "it": ("Che risultati ha portato in agenzia?", "Su uno degli account di Camila Marketing, da luglio a settembre 2026, ha standardizzato il feed e la routine di analytics. Risultato: **reach +213%** (da 3,1 mila a 9,7 mila account al mese), **interazioni +698%** e visualizzazioni +68%.", ["agenzia", "reach", "copertura", "feed", "213", "interazioni", "contenuti", "social", "instagram", "camila"]),
        "fr": ("Quels résultats a-t-il obtenus en agence ?", "Sur l'un des comptes de Camila Marketing, de juillet à septembre 2026, il a standardisé le feed et la routine d'analytics. Résultat : **portée +213 %** (de 3,1 k à 9,7 k comptes par mois), **interactions +698 %** et vues +68 %.", ["agence", "portee", "portée", "feed", "213", "interactions", "contenu", "reseaux", "réseaux", "instagram", "camila"]),
    }),
    ("numbers", "cases", {
        "pt": ("Quais são os principais números?", "**762** academias no rollout nacional da Smart Fit; **−60 pontos percentuais** de detração; **~90%** de sentimento positivo; produtividade **2×** (de 60 para 120 interações por analista ao dia); **R$ 0** de mídia incremental; **+213%** de alcance e **+698%** de interações em uma conta da agência; **100%** das respostas aprovadas no primeiro envio no case McDonald's.", ["numero", "número", "numeros", "números", "resultado", "metrica", "métrica", "kpi", "impacto", "dados"]),
        "en": ("What are his key numbers?", "**762** gyms in Smart Fit's national rollout; **−60 percentage points** of detraction; **~90%** positive sentiment; **2×** productivity (from 60 to 120 interactions per analyst a day); **zero** incremental media spend; **+213%** reach and **+698%** interactions on one agency account; **100%** of replies approved on first submission in the McDonald's case.", ["number", "result", "metric", "kpi", "impact", "data", "achievement"]),
        "es": ("¿Cuáles son sus principales números?", "**762** gimnasios en el rollout nacional de Smart Fit; **−60 puntos porcentuales** de detracción; **~90%** de sentimiento positivo; productividad **2×** (de 60 a 120 interacciones por analista al día); **cero** inversión incremental en medios; **+213%** de alcance y **+698%** de interacciones en una cuenta de la agencia; **100%** de respuestas aprobadas en el primer envío en el caso McDonald's.", ["numero", "número", "resultado", "metrica", "métrica", "kpi", "impacto", "datos", "logro"]),
        "it": ("Quali sono i numeri principali?", "**762** palestre nel rollout nazionale di Smart Fit; **−60 punti percentuali** di detrazione; **~90%** di sentiment positivo; produttività **2×** (da 60 a 120 interazioni per analista al giorno); **zero** investimento media aggiuntivo; **+213%** di reach e **+698%** di interazioni su un account dell'agenzia; **100%** delle risposte approvate al primo invio nel case McDonald's.", ["numeri", "numero", "risultat", "metrich", "kpi", "impatto", "dati"]),
        "fr": ("Quels sont ses chiffres clés ?", "**762** salles dans le déploiement national de Smart Fit ; **−60 points de pourcentage** de détraction ; **~90 %** de sentiment positif ; productivité **×2** (de 60 à 120 interactions par analyste et par jour) ; **zéro** investissement média supplémentaire ; **+213 %** de portée et **+698 %** d'interactions sur un compte de l'agence ; **100 %** des réponses validées dès le premier envoi dans le cas McDonald's.", ["chiffre", "resultat", "résultat", "metrique", "métrique", "kpi", "impact", "donnees", "données"]),
    }),
    ("brands", "cases", {
        "pt": ("Com quais marcas ele já trabalhou?", "Nos trabalhos e cases do portfólio aparecem **Smart Fit, McDonald's, Race Bootcamp, Jab House, Velocity, Vidya, Tonus Gym, Aera Pilates e Kore**, além dos times da Elife, da Camila Marketing e da Hoom Interativa. Na Elife, ele atendeu 8 marcas do ecossistema Smart Fit e Bio Ritmo.", ["marca", "marcas", "cliente", "clientes", "atendeu"]),
        "en": ("Which brands has he worked with?", "His work and cases include **Smart Fit, McDonald's, Race Bootcamp, Jab House, Velocity, Vidya, Tonus Gym, Aera Pilates and Kore**, plus the Elife, Camila Marketing and Hoom Interativa teams. At Elife he covered 8 brands in the Smart Fit and Bio Ritmo ecosystem.", ["brand", "client", "customers", "worked with"]),
        "es": ("¿Con qué marcas ha trabajado?", "En sus trabajos y casos aparecen **Smart Fit, McDonald's, Race Bootcamp, Jab House, Velocity, Vidya, Tonus Gym, Aera Pilates y Kore**, además de los equipos de Elife, Camila Marketing y Hoom Interativa. En Elife atendió 8 marcas del ecosistema Smart Fit y Bio Ritmo.", ["marca", "cliente", "trabajado con"]),
        "it": ("Con quali brand ha lavorato?", "Nei suoi lavori e case compaiono **Smart Fit, McDonald's, Race Bootcamp, Jab House, Velocity, Vidya, Tonus Gym, Aera Pilates e Kore**, oltre ai team di Elife, Camila Marketing e Hoom Interativa. In Elife ha seguito 8 brand dell'ecosistema Smart Fit e Bio Ritmo.", ["brand", "marchi", "marca", "clienti", "cliente", "lavorato con"]),
        "fr": ("Avec quelles marques a-t-il travaillé ?", "Ses missions et cas incluent **Smart Fit, McDonald's, Race Bootcamp, Jab House, Velocity, Vidya, Tonus Gym, Aera Pilates et Kore**, ainsi que les équipes d'Elife, Camila Marketing et Hoom Interativa. Chez Elife, il a suivi 8 marques de l'écosystème Smart Fit et Bio Ritmo.", ["marque", "client", "travaille avec", "travaillé avec"]),
    }),
    ("lead", "cases", {
        "pt": ("Ele tem experiência de liderança?", "Tem. É **cofundador e líder da Agência Farol** (8 integrantes, 9 clientes atendidos), liderou a operação da **Galáxia Comunicação**, com um time de 30 pessoas, ao lado das discentes orientadoras, e conduziu os 10 jurados e palestrantes do Prêmio Prisma. No trabalho, coordena 3 contas de ponta a ponta.", ["lider", "líder", "lideranca", "liderança", "liderou", "time", "equipe", "gestao de pessoas", "gestão de pessoas", "galaxia", "galáxia", "prisma"]),
        "en": ("Does he have leadership experience?", "Yes. He's the **co-founder and leader of Agência Farol** (8 members, 9 clients served), led the operation of **Galáxia Comunicação**, a 30-person team, alongside the student supervisors, and managed the 10 judges and speakers of the Prisma Award. At work, he runs 3 accounts end to end.", ["lead", "leader", "leadership", "team", "manage people", "galaxia", "prisma"]),
        "es": ("¿Tiene experiencia de liderazgo?", "Sí. Es **cofundador y líder de la Agência Farol** (8 integrantes, 9 clientes atendidos), lideró la operación de **Galáxia Comunicação**, con un equipo de 30 personas, junto a las estudiantes orientadoras, y condujo a los 10 jurados y ponentes del Premio Prisma. En el trabajo, coordina 3 cuentas de punta a punta.", ["lider", "líder", "liderazgo", "equipo", "gestion de personas", "gestión de personas", "galaxia", "prisma"]),
        "it": ("Ha esperienza di leadership?", "Sì. È **cofondatore e leader dell'Agência Farol** (8 membri, 9 clienti seguiti), ha guidato l'operatività di **Galáxia Comunicação**, un team di 30 persone, insieme alle studentesse coordinatrici, e ha gestito i 10 giurati e relatori del Premio Prisma. Al lavoro segue 3 account end-to-end.", ["leader", "leadership", "guida", "team", "squadra", "gestione persone", "galaxia", "prisma"]),
        "fr": ("A-t-il de l'expérience en leadership ?", "Oui. Il est **cofondateur et leader de l'Agência Farol** (8 membres, 9 clients accompagnés), a dirigé l'opération de **Galáxia Comunicação**, une équipe de 30 personnes, aux côtés des étudiantes encadrantes, et a géré les 10 jurés et intervenants du Prix Prisma. Au travail, il pilote 3 comptes de bout en bout.", ["leader", "leadership", "diriger", "dirige", "equipe", "équipe", "management", "galaxia", "prisma"]),
    }),
    ("flights", "projects", {
        "pt": ("O que é o FlightS?", "É um agente de inteligência tarifária que o Vitor criou: você define a rota, as datas e o preço que aceita pagar, e ele vigia o Google Flights e avisa no **Telegram** quando a tarifa aparece. Tem uma versão aberta para qualquer pessoa usar: [acessar o FlightS](flights/).", ["flights", "flight", "passagem", "passagens", "voo", "voos", "aereo", "aéreo", "telegram", "tarifa", "viagem"]),
        "en": ("What is FlightS?", "It's an airfare intelligence agent Vitor built: you set the route, the dates and the price you're willing to pay, and it watches Google Flights and pings you on **Telegram** when the fare shows up. There's an open version anyone can use: [open FlightS](flights/).", ["flights", "flight", "airfare", "fare", "ticket", "plane", "telegram", "travel"]),
        "es": ("¿Qué es FlightS?", "Es un agente de inteligencia tarifaria que creó Vitor: defines la ruta, las fechas y el precio que aceptas pagar, y vigila Google Flights y te avisa por **Telegram** cuando aparece la tarifa. Hay una versión abierta para que cualquiera la use: [abrir FlightS](flights/).", ["flights", "flight", "pasaje", "vuelo", "aereo", "aéreo", "telegram", "tarifa", "viaje"]),
        "it": ("Cos'è FlightS?", "È un agente di intelligence sulle tariffe aeree creato da Vitor: imposti tratta, date e prezzo che sei disposto a pagare, lui controlla Google Flights e ti avvisa su **Telegram** quando la tariffa arriva. C'è una versione aperta che chiunque può usare: [apri FlightS](flights/).", ["flights", "flight", "biglietto", "volo", "voli", "aereo", "telegram", "tariffa", "viaggio"]),
        "fr": ("Qu'est-ce que FlightS ?", "C'est un agent d'intelligence tarifaire créé par Vitor : vous fixez le trajet, les dates et le prix que vous acceptez de payer, il surveille Google Flights et vous prévient sur **Telegram** quand le tarif apparaît. Une version ouverte est accessible à tous : [ouvrir FlightS](flights/).", ["flights", "flight", "billet", "vol", "vols", "avion", "telegram", "tarif", "voyage"]),
    }),
    ("ant", "projects", {
        "pt": ("O que é o Projeto ANT?", "São três **MVPs em desenvolvimento** de apoio à decisão, especificados e construídos pelo Vitor com Claude Code: **Align** (risco de execução de campanha e caminho crítico entre times), **Nest** (índice de detração e causa raiz) e **Trust** (auditoria de recomendações e taxa de acerto). As demos usam **dados simulados**, sempre sinalizados. Dá para testar a simulação aqui no portfólio: [abrir a plataforma](#ant).", ["ant", "align", "nest", "trust", "mvp", "mvps", "apoio a decisao", "apoio à decisão"]),
        "en": ("What is Project ANT?", "Three decision-support **MVPs in development**, specified and built by Vitor with Claude Code: **Align** (campaign execution risk and the critical path between teams), **Nest** (detraction index and root cause) and **Trust** (recommendation audit and hit rate). The demos use **simulated data**, always labeled. You can try the simulation right here: [open the platform](#ant).", ["ant", "align", "nest", "trust", "mvp", "mvps", "decision support"]),
        "es": ("¿Qué es el Proyecto ANT?", "Son tres **MVPs en desarrollo** de apoyo a la decisión, especificados y construidos por Vitor con Claude Code: **Align** (riesgo de ejecución de campaña y ruta crítica entre equipos), **Nest** (índice de detracción y causa raíz) y **Trust** (auditoría de recomendaciones y tasa de acierto). Las demos usan **datos simulados**, siempre señalados. Puedes probar la simulación aquí mismo: [abrir la plataforma](#ant).", ["ant", "align", "nest", "trust", "mvp", "mvps", "apoyo a la decision", "apoyo a la decisión"]),
        "it": ("Cos'è il Progetto ANT?", "Sono tre **MVP in sviluppo** di supporto alle decisioni, specificati e costruiti da Vitor con Claude Code: **Align** (rischio di esecuzione delle campagne e percorso critico tra team), **Nest** (indice di detrazione e causa radice) e **Trust** (audit delle raccomandazioni e tasso di successo). Le demo usano **dati simulati**, sempre segnalati. Puoi provare la simulazione qui: [apri la piattaforma](#ant).", ["ant", "align", "nest", "trust", "mvp", "supporto alle decisioni"]),
        "fr": ("Qu'est-ce que le Projet ANT ?", "Trois **MVP en développement** d'aide à la décision, spécifiés et construits par Vitor avec Claude Code : **Align** (risque d'exécution des campagnes et chemin critique entre équipes), **Nest** (indice de détraction et cause racine) et **Trust** (audit des recommandations et taux de réussite). Les démos utilisent des **données simulées**, toujours signalées. Vous pouvez tester la simulation ici : [ouvrir la plateforme](#ant).", ["ant", "align", "nest", "trust", "mvp", "aide a la decision", "aide à la décision"]),
    }),
    ("quiz", "projects", {
        "pt": ("E o Quiz de Cápsulas?", "É um minigame autoral, sem marca nenhuma: você responde 7, 13 ou 20 perguntas, um motor de recomendação determinístico escolhe o seu café entre 12 sabores, e a cena 3D acompanha a jornada, da plantação à xícara. [Jogar agora](#quiz)", ["quiz", "capsula", "cápsula", "capsulas", "cápsulas", "cafe", "café", "minigame", "jogo", "jogar"]),
        "en": ("And the Capsule Quiz?", "It's an original minigame with no brand at all: you answer 7, 13 or 20 questions, a deterministic recommendation engine picks your coffee from 12 flavors, and the 3D scene follows the journey from farm to cup. [Play now](#quiz)", ["quiz", "capsule", "coffee", "minigame", "game", "play"]),
        "es": ("¿Y el Quiz de Cápsulas?", "Es un minijuego de autor, sin ninguna marca: respondes 7, 13 o 20 preguntas, un motor de recomendación determinístico elige tu café entre 12 sabores y la escena 3D acompaña el recorrido, de la plantación a la taza. [Jugar ahora](#quiz)", ["quiz", "capsula", "cápsula", "cafe", "café", "minijuego", "juego", "jugar"]),
        "it": ("E il Quiz delle Capsule?", "È un minigioco d'autore, senza alcun brand: rispondi a 7, 13 o 20 domande, un motore di raccomandazione deterministico sceglie il tuo caffè tra 12 gusti e la scena 3D segue il viaggio, dalla piantagione alla tazzina. [Gioca ora](#quiz)", ["quiz", "capsul", "caffe", "caffè", "minigioco", "gioco", "gioca"]),
        "fr": ("Et le Quiz des Capsules ?", "C'est un mini-jeu original, sans aucune marque : vous répondez à 7, 13 ou 20 questions, un moteur de recommandation déterministe choisit votre café parmi 12 saveurs, et la scène 3D suit le parcours, de la plantation à la tasse. [Jouer maintenant](#quiz)", ["quiz", "capsule", "cafe", "café", "mini-jeu", "mini jeu", "jeu", "jouer"]),
    }),
    ("refs", "projects", {
        "pt": ("O que é a Plataforma de Referências Criativas?", "Uma ferramenta que o Vitor criou para o próprio dia a dia: transforma um direcionamento criativo em referências visuais, com o racional de cada uma, e reduz o retrabalho entre atendimento e criação. Agora tem uma versão aberta: você cola o briefing, vota nas referências e ela refina com perguntas. [Testar a plataforma](refs/)", ["referencia", "referência", "referencias", "referências", "criativa", "briefing", "refs", "moodboard"]),
        "en": ("What is the Creative References Platform?", "A tool Vitor built for his own day-to-day work: it turns a creative direction into visual references, with the rationale for each one, and cuts rework between account management and creative. There's now an open version: paste a brief, vote on the references and it refines with questions. [Try the platform](refs/)", ["reference", "creative", "briefing", "refs", "moodboard"]),
        "es": ("¿Qué es la Plataforma de Referencias Creativas?", "Una herramienta que Vitor creó para su día a día: convierte una dirección creativa en referencias visuales, con el racional de cada una, y reduce el retrabajo entre cuentas y creatividad. Ahora tiene una versión abierta: pegas el brief, votas las referencias y ella refina con preguntas. [Probar la plataforma](refs/)", ["referencia", "creativa", "briefing", "refs", "moodboard"]),
        "it": ("Cos'è la Piattaforma di Riferimenti Creativi?", "Uno strumento che Vitor ha creato per il suo lavoro quotidiano: trasforma una direzione creativa in riferimenti visivi, con il razionale di ciascuno, e riduce le rilavorazioni tra account e creativi. Ora c'è una versione aperta: incolli il brief, voti i riferimenti e lei affina con domande. [Prova la piattaforma](refs/)", ["riferiment", "creativ", "briefing", "refs", "moodboard"]),
        "fr": ("Qu'est-ce que la Plateforme de Références Créatives ?", "Un outil que Vitor a créé pour son quotidien : il transforme une direction créative en références visuelles, avec le rationnel de chacune, et réduit les allers-retours entre gestion de compte et création. Il existe désormais une version ouverte : collez le brief, votez sur les références et elle affine avec des questions. [Essayer la plateforme](refs/)", ["reference", "référence", "creati", "créati", "brief", "refs", "moodboard"]),
    }),
    ("farol", "projects", {
        "pt": ("O que é a Agência Farol?", "É uma agência de comunicação e marketing que o Vitor **cofundou com mais sete colegas** no primeiro semestre da faculdade e que ele lidera. A operação se apoia em IA generativa do começo ao fim, da pesquisa de mercado ao conteúdo, copy, edição e dados. Já atendeu 9 clientes.", ["farol", "cofundou", "fundou", "fundador", "agencia propria", "agência própria", "startup"]),
        "en": ("What is Agência Farol?", "A communication and marketing agency Vitor **co-founded with seven classmates** in his first semester of college, and which he leads. The whole operation runs on generative AI, from market research to content, copy, editing and data. It has served 9 clients.", ["farol", "co-founded", "cofounded", "founder", "founded", "own agency", "startup"]),
        "es": ("¿Qué es la Agência Farol?", "Es una agencia de comunicación y marketing que Vitor **cofundó con otros siete compañeros** en el primer semestre de la carrera y que él lidera. Toda la operación se apoya en IA generativa, de la investigación de mercado al contenido, copy, edición y datos. Ya atendió a 9 clientes.", ["farol", "cofundo", "cofundó", "fundador", "fundo", "fundó", "agencia propia", "startup"]),
        "it": ("Cos'è l'Agência Farol?", "È un'agenzia di comunicazione e marketing che Vitor ha **cofondato con altri sette compagni** nel primo semestre di università e che guida. Tutta l'operatività si basa sull'IA generativa, dalla ricerca di mercato ai contenuti, copy, montaggio e dati. Ha già seguito 9 clienti.", ["farol", "cofondato", "fondatore", "fondato", "agenzia propria", "startup"]),
        "fr": ("Qu'est-ce que l'Agência Farol ?", "Une agence de communication et de marketing que Vitor a **cofondée avec sept camarades** dès son premier semestre à l'université, et qu'il dirige. Toute l'opération s'appuie sur l'IA générative, de l'étude de marché au contenu, au copywriting, au montage et aux données. Elle a déjà accompagné 9 clients.", ["farol", "cofonde", "cofondé", "fondateur", "fonde", "fondé", "propre agence", "startup"]),
    }),
    ("ai", "projects", {
        "pt": ("Como ele usa IA?", "Para construir produto de ponta a ponta: ele especifica requisitos e regras de negócio, desenvolve com **Claude Code** e Python, integra LLMs via API (Claude, GPT e Gemini) e publica em nuvem. Também monta automações em n8n. A IA acelera a engenharia; decisão de produto, lógica de negócio e validação ficam com ele.", ["ia", "inteligencia artificial", "inteligência artificial", "claude", "gpt", "chatgpt", "gemini", "llm", "prompt", "n8n", "automacao", "automação", "coding", "codigo", "código", "programa", "vibe coding"]),
        "en": ("How does he use AI?", "To build products end to end: he specifies requirements and business rules, develops with **Claude Code** and Python, integrates LLMs via API (Claude, GPT and Gemini) and deploys to the cloud. He also builds n8n automations. AI speeds up the engineering; product decisions, business logic and validation stay with him.", ["ai", "artificial intelligence", "claude", "gpt", "chatgpt", "gemini", "llm", "prompt", "n8n", "automation", "coding", "code", "program", "vibe coding"]),
        "es": ("¿Cómo usa la IA?", "Para construir producto de punta a punta: especifica requisitos y reglas de negocio, desarrolla con **Claude Code** y Python, integra LLMs vía API (Claude, GPT y Gemini) y publica en la nube. También arma automatizaciones en n8n. La IA acelera la ingeniería; la decisión de producto, la lógica de negocio y la validación quedan en sus manos.", ["ia", "inteligencia artificial", "claude", "gpt", "chatgpt", "gemini", "llm", "prompt", "n8n", "automatiza", "coding", "codigo", "código", "programa", "vibe coding"]),
        "it": ("Come usa l'IA?", "Per costruire prodotti end-to-end: definisce requisiti e regole di business, sviluppa con **Claude Code** e Python, integra LLM via API (Claude, GPT e Gemini) e pubblica in cloud. Crea anche automazioni in n8n. L'IA accelera l'ingegneria; decisioni di prodotto, logica di business e validazione restano a lui.", ["ia", "intelligenza artificiale", "claude", "gpt", "chatgpt", "gemini", "llm", "prompt", "n8n", "automazion", "coding", "codice", "programma", "vibe coding"]),
        "fr": ("Comment utilise-t-il l'IA ?", "Pour construire des produits de bout en bout : il spécifie les besoins et les règles métier, développe avec **Claude Code** et Python, intègre des LLM via API (Claude, GPT et Gemini) et publie dans le cloud. Il crée aussi des automatisations sur n8n. L'IA accélère l'ingénierie ; les décisions produit, la logique métier et la validation restent entre ses mains.", ["ia", "intelligence artificielle", "claude", "gpt", "chatgpt", "gemini", "llm", "prompt", "n8n", "automatisation", "coding", "code", "programme", "vibe coding"]),
    }),
    ("music", "me", {
        "pt": ("Que músicas ele curte?", "Ele é audiófilo amador e music lover: tenta reproduzir no teclado e no GarageBand tudo o que ouve e compõe melodias no piano. Entre as referências estão **Taylor Swift, Lana Del Rey, Lorde, Charli XCX, Sabrina Carpenter, Marina Sena, Harry Styles e Zara Larsson**.", ["musica", "música", "musicas", "músicas", "cantor", "cantora", "artista", "banda", "playlist", "ouve", "piano", "teclado", "pop"]),
        "en": ("What music does he like?", "He's an amateur audiophile and music lover: he tries to play everything he hears on keyboard and in GarageBand, and composes melodies on the piano. His references include **Taylor Swift, Lana Del Rey, Lorde, Charli XCX, Sabrina Carpenter, Marina Sena, Harry Styles and Zara Larsson**.", ["music", "singer", "artist", "band", "playlist", "listen", "piano", "keyboard", "pop", "song"]),
        "es": ("¿Qué música le gusta?", "Es audiófilo aficionado y music lover: intenta tocar en el teclado y en GarageBand todo lo que escucha, y compone melodías al piano. Entre sus referencias están **Taylor Swift, Lana Del Rey, Lorde, Charli XCX, Sabrina Carpenter, Marina Sena, Harry Styles y Zara Larsson**.", ["musica", "música", "cantante", "artista", "banda", "playlist", "escucha", "piano", "teclado", "pop", "cancion", "canción"]),
        "it": ("Che musica ascolta?", "È un audiofilo amatoriale e un music lover: prova a suonare alla tastiera e in GarageBand tutto ciò che ascolta e compone melodie al pianoforte. Tra i suoi riferimenti ci sono **Taylor Swift, Lana Del Rey, Lorde, Charli XCX, Sabrina Carpenter, Marina Sena, Harry Styles e Zara Larsson**.", ["musica", "cantant", "artist", "band", "playlist", "ascolta", "piano", "tastiera", "pop", "canzon"]),
        "fr": ("Quelle musique aime-t-il ?", "C'est un audiophile amateur et un music lover : il essaie de rejouer au clavier et sur GarageBand tout ce qu'il écoute, et compose des mélodies au piano. Parmi ses références : **Taylor Swift, Lana Del Rey, Lorde, Charli XCX, Sabrina Carpenter, Marina Sena, Harry Styles et Zara Larsson**.", ["musique", "chanteu", "artiste", "groupe", "playlist", "ecoute", "écoute", "piano", "clavier", "pop", "chanson"]),
    }),
    ("films", "me", {
        "pt": ("E filmes?", "Cinema é uma das paixões dele: o Vitor se descreve como apaixonado pela sétima arte e vive imerso em cultura pop. A lista de filmes favoritos eu ainda não tenho, então essa vale perguntar direto para ele.", ["filme", "filmes", "cinema", "serie", "série", "series", "séries", "setima arte", "sétima arte", "diretor"]),
        "en": ("And movies?", "Cinema is one of his passions: Vitor describes himself as passionate about film and immersed in pop culture. I don't have his list of favorite movies yet, so that one's worth asking him directly.", ["movie", "film", "cinema", "series", "show", "director"]),
        "es": ("¿Y películas?", "El cine es una de sus pasiones: Vitor se describe como apasionado del séptimo arte y vive inmerso en la cultura pop. Todavía no tengo su lista de películas favoritas, así que esa vale preguntársela directamente.", ["pelicula", "película", "cine", "serie", "septimo arte", "séptimo arte", "director"]),
        "it": ("E i film?", "Il cinema è una delle sue passioni: Vitor si descrive come appassionato della settima arte e immerso nella cultura pop. La lista dei suoi film preferiti non ce l'ho ancora, quindi questa conviene chiederla a lui.", ["film", "cinema", "serie", "settima arte", "regista"]),
        "fr": ("Et les films ?", "Le cinéma est l'une de ses passions : Vitor se décrit comme passionné par le septième art et baigne dans la pop culture. Je n'ai pas encore sa liste de films préférés, donc mieux vaut lui poser la question directement.", ["film", "cinema", "cinéma", "serie", "série", "septieme art", "septième art", "realisateur", "réalisateur"]),
    }),
    ("hobbies", "me", {
        "pt": ("O que ele curte fora do trabalho?", "Cinema, música, arte, tecnologia, viagens e museus. Ele também se considera uma **enciclopédia do mundo automotivo**, vive imerso em cultura pop e pratica natação e corrida.", ["hobby", "hobbies", "gosta", "curte", "lazer", "tempo livre", "fora do trabalho", "carro", "carros", "esporte", "natacao", "natação", "corrida", "viagem", "museu"]),
        "en": ("What does he enjoy outside work?", "Cinema, music, art, technology, travel and museums. He also considers himself an **encyclopedia of the automotive world**, lives immersed in pop culture and swims and runs.", ["hobby", "hobbies", "enjoy", "likes", "free time", "outside work", "car", "cars", "sport", "swim", "run", "travel", "museum"]),
        "es": ("¿Qué le gusta fuera del trabajo?", "El cine, la música, el arte, la tecnología, los viajes y los museos. También se considera una **enciclopedia del mundo automotor**, vive inmerso en la cultura pop y practica natación y running.", ["hobby", "gusta", "tiempo libre", "fuera del trabajo", "auto", "coche", "carro", "deporte", "natacion", "natación", "correr", "viaje", "museo"]),
        "it": ("Cosa gli piace fuori dal lavoro?", "Cinema, musica, arte, tecnologia, viaggi e musei. Si considera anche un'**enciclopedia del mondo dell'automobile**, vive immerso nella cultura pop e pratica nuoto e corsa.", ["hobby", "piace", "tempo libero", "fuori dal lavoro", "auto", "macchin", "sport", "nuoto", "corsa", "viagg", "muse"]),
        "fr": ("Qu'aime-t-il en dehors du travail ?", "Le cinéma, la musique, l'art, la technologie, les voyages et les musées. Il se considère aussi comme une **encyclopédie du monde automobile**, baigne dans la pop culture et pratique la natation et la course à pied.", ["hobby", "loisir", "aime", "temps libre", "en dehors du travail", "voiture", "auto", "sport", "natation", "course", "voyage", "musee", "musée"]),
    }),
    ("fun", "me", {
        "pt": ("Me conta uma curiosidade", None, ["curiosidade", "curiosidades", "fato", "segredo", "engracado", "engraçado", "conta algo", "voce sabia", "você sabia", "aleatorio", "aleatório"]),
        "en": ("Tell me a fun fact", None, ["fun fact", "curious", "trivia", "secret", "funny", "random", "did you know"]),
        "es": ("Cuéntame una curiosidad", None, ["curiosidad", "dato", "secreto", "gracioso", "sabias", "sabías", "aleatorio"]),
        "it": ("Raccontami una curiosità", None, ["curiosita", "curiosità", "aneddot", "segreto", "divertente", "sapevi", "a caso"]),
        "fr": ("Racontez-moi une anecdote", None, ["anecdote", "curiosite", "curiosité", "secret", "drole", "drôle", "saviez", "au hasard"]),
    }),
    ("contact", "contact", {
        "pt": ("Como falo com ele?", "Pelo [e-mail](mailto:" + MAIL + ") (" + MAIL + "), pelo [LinkedIn](" + LI + ") ou pelo [WhatsApp](" + WA + "). Ele responde rápido em português, inglês ou espanhol. Também dá para escrever direto na [seção Contato](#contact).", ["contato", "email", "e-mail", "whatsapp", "linkedin", "falar com", "telefone", "conversar", "entrevista", "chamar"]),
        "en": ("How can I reach him?", "By [email](mailto:" + MAIL + ") (" + MAIL + "), on [LinkedIn](" + LI + ") or on [WhatsApp](" + WA + "). He replies quickly in Portuguese, English or Spanish. You can also write straight from the [Contact section](#contact).", ["contact", "email", "e-mail", "whatsapp", "linkedin", "reach", "phone", "talk to", "interview", "get in touch"]),
        "es": ("¿Cómo hablo con él?", "Por [correo](mailto:" + MAIL + ") (" + MAIL + "), por [LinkedIn](" + LI + ") o por [WhatsApp](" + WA + "). Responde rápido en portugués, inglés o español. También puedes escribir directo desde la [sección Contacto](#contact).", ["contacto", "correo", "email", "whatsapp", "linkedin", "hablar con", "telefono", "teléfono", "entrevista"]),
        "it": ("Come posso contattarlo?", "Via [email](mailto:" + MAIL + ") (" + MAIL + "), su [LinkedIn](" + LI + ") o su [WhatsApp](" + WA + "). Risponde rapidamente in portoghese, inglese o spagnolo. Puoi anche scrivere direttamente dalla [sezione Contatti](#contact).", ["contatt", "email", "e-mail", "whatsapp", "linkedin", "parlare con", "telefono", "colloquio"]),
        "fr": ("Comment le contacter ?", "Par [e-mail](mailto:" + MAIL + ") (" + MAIL + "), sur [LinkedIn](" + LI + ") ou sur [WhatsApp](" + WA + "). Il répond vite en portugais, en anglais ou en espagnol. Vous pouvez aussi écrire directement depuis la [section Contact](#contact).", ["contact", "e-mail", "email", "whatsapp", "linkedin", "joindre", "telephone", "téléphone", "entretien", "parler"]),
    }),
]

FUN = {
    "pt": [
        "Aos 3 anos, antes de falar e escrever direito, ele já ligava o computador e entrava na internet sozinho. A primeira palavra que escreveu foi **“gato”**, no computador.",
        "Aos 10 anos, ele venceu um concurso de redação.",
        "Aos 12, reativou o grupo socioambiental da escola, que virou uma parceria com o município.",
        "Aos 15, já vendia filtros de realidade aumentada que criava no Spark AR.",
        "Ele se candidatou **4 vezes** à Elife antes de ser contratado, voltando a cada vez com o feedback anterior aplicado.",
        "Na adolescência, deu aulas de inglês voluntárias para vizinhos do condomínio.",
        "Ele trocou o curso de Economia por Publicidade.",
        "Ele se considera uma enciclopédia do mundo automotivo.",
    ],
    "en": [
        "At 3, before he could properly talk or write, he was already turning on the computer and going online by himself. The first word he ever wrote was **“gato”** (cat), on the computer.",
        "At 10, he won a writing competition.",
        "At 12, he revived his school's environmental group, which became a partnership with the city.",
        "At 15, he was already selling augmented reality filters he made in Spark AR.",
        "He applied to Elife **4 times** before being hired, coming back each time with the previous feedback applied.",
        "As a teenager, he taught English for free to neighbors in his building.",
        "He switched from Economics to Advertising.",
        "He considers himself an encyclopedia of the automotive world.",
    ],
    "es": [
        "A los 3 años, antes de hablar y escribir bien, ya encendía la computadora y entraba a internet solo. La primera palabra que escribió fue **“gato”**, en la computadora.",
        "A los 10 años ganó un concurso de redacción.",
        "A los 12 reactivó el grupo socioambiental de su escuela, que se convirtió en una alianza con el municipio.",
        "A los 15 ya vendía filtros de realidad aumentada que creaba en Spark AR.",
        "Se postuló **4 veces** a Elife antes de ser contratado, volviendo cada vez con el feedback anterior aplicado.",
        "En la adolescencia dio clases de inglés voluntarias a vecinos de su edificio.",
        "Cambió la carrera de Economía por Publicidad.",
        "Se considera una enciclopedia del mundo automotor.",
    ],
    "it": [
        "A 3 anni, prima ancora di parlare e scrivere bene, accendeva già il computer e andava su internet da solo. La prima parola che ha scritto è stata **“gato”** (gatto), al computer.",
        "A 10 anni ha vinto un concorso di scrittura.",
        "A 12 anni ha rilanciato il gruppo socio-ambientale della sua scuola, diventato poi una collaborazione con il comune.",
        "A 15 anni vendeva già filtri in realtà aumentata creati da lui su Spark AR.",
        "Si è candidato **4 volte** in Elife prima di essere assunto, tornando ogni volta con il feedback precedente applicato.",
        "Da adolescente ha dato lezioni di inglese gratuite ai vicini del suo condominio.",
        "Ha lasciato Economia per Pubblicità.",
        "Si considera un'enciclopedia del mondo dell'automobile.",
    ],
    "fr": [
        "À 3 ans, avant même de bien parler et écrire, il allumait déjà l'ordinateur et allait sur internet tout seul. Le premier mot qu'il a écrit était **« gato »** (chat), sur l'ordinateur.",
        "À 10 ans, il a remporté un concours de rédaction.",
        "À 12 ans, il a relancé le groupe socio-environnemental de son école, devenu un partenariat avec la mairie.",
        "À 15 ans, il vendait déjà des filtres de réalité augmentée qu'il créait sur Spark AR.",
        "Il a postulé **4 fois** chez Elife avant d'être recruté, en revenant à chaque fois avec le feedback précédent appliqué.",
        "Adolescent, il a donné des cours d'anglais bénévoles à des voisins de sa résidence.",
        "Il a quitté l'économie pour la publicité.",
        "Il se considère comme une encyclopédie du monde automobile.",
    ],
}

# Perguntas que aparecem logo de cara
START = ["who", "smartfit", "flights", "music", "fun", "hire"]


def build():
    out = {}
    for l in LANGS:
        items = []
        for iid, cat, tr in BANK:
            q, a, k = tr[l]
            items.append({"id": iid, "c": cat, "q": q, "a": a, "k": k})
        out[l] = {"ui": UI[l], "cats": [[c, n[l]] for c, n in CATS], "items": items, "fun": FUN[l], "start": START}
    # paridade
    ref = out["pt"]
    for l in LANGS:
        assert set(out[l]["ui"]) == set(ref["ui"]), l
        assert [i["id"] for i in out[l]["items"]] == [i["id"] for i in ref["items"]], l
        assert len(out[l]["fun"]) == len(ref["fun"]), l
        for i in out[l]["items"]:
            assert i["q"] and (i["a"] or i["id"] == "fun") and i["k"], (l, i["id"])
    return out


def kb_text(lang):
    """Perguntas e respostas em texto corrido, para a base de conhecimento do servidor."""
    d = build()[lang]
    lines = []
    for i in d["items"]:
        a = i["a"] if i["a"] else " ".join(d["fun"])
        lines.append("Q: " + i["q"] + "\nA: " + a)
    return "\n\n".join(lines)


if __name__ == "__main__":
    import json
    b = build()
    print({l: len(json.dumps(b[l], ensure_ascii=False)) for l in b})
