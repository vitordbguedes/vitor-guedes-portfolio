# -*- coding: utf-8 -*-
"""Ajustes v3: navegação no idioma da página, texto em primeira pessoa e business centered,
formulário de e-mail, nova barra de marcas e foto principal tremida."""

BRANDS = ["Smart Fit", "Race Bootcamp", "McDonald's", "Jab House", "Elife", "Velocity",
          "Camila Marketing", "Vidya", "Tonus Gym", "Hoom Interativa", "Aera Pilates", "Kore"]

COMMON3 = {
    "brands": BRANDS,
    "hero.cursor": "Guedes",
    "hero.sub": "Communications, MarTech<br><i>&amp;</i> Operations.",
    "meta.title": "Vitor Guedes · Communications, MarTech & Operations",
}

PT3 = {
    # navegação e títulos: português, só cases e skills em inglês
    "nav.about": "Sobre", "nav.exp": "Experiência", "nav.cases": "Cases", "nav.projects": "Projetos",
    "nav.how": "Como trabalho", "nav.skills": "Skills", "nav.lead": "Liderança", "nav.edu": "Formação", "nav.contact": "Contato",
    "t.about": "sobre mim", "t.toc": "sumário", "t.impact": "impacto", "t.exp": "experiência", "t.cases": "cases",
    "t.projects": "projetos", "t.how": "como eu trabalho", "t.skills": "skills", "t.lead": "liderança",
    "t.edu": "formação", "t.contact": "contato",
    "toc": [["experiência", "#experience", "sky"], ["cases", "#cases", "lime"], ["projetos", "#projects", "pink"],
            ["como eu trabalho", "#how", "yellow"], ["skills", "#skills", "lilac"], ["formação", "#education", "orange"]],
    "exp.tab": "EXPERIÊNCIA", "pr.tab": "PROJETO",
    "about.folders": ["linkedin", "cases", "projetos", "contato"],

    "meta.desc": "Portfólio de Vitor Guedes: comunicação, brand strategy, MarTech, dados, IA e produto, com foco em negócio e management. Cases Smart Fit × Olimpíadas de Paris 2024, McDonald's × GRAMMYs, FlightS e Projeto ANT.",
    "alt.hero": "Vitor em movimento na praia, foto tremida",
    "hero.desc": "Trabalho onde comunicação, brand strategy, dados e IA viram resultado de negócio. Construo marcas, operações e produtos com ownership do diagnóstico ao número.",
    "hero.mail": "E-mail",
    "hero.sideL": ["Insight em decisão.", "Eu diagnostico, monto o business case e levo até o rollout."],
    "hero.sideR": ["Marcas, contas e produtos.", "8 marcas · 3 contas · 3 MVPs"],
    "brands.label": "Marcas e times nos meus trabalhos e cases",

    "about.p1": "Sou profissional de comunicação e brand strategy, com base em MarTech, dados e IA. Começo sempre pelo negócio: entendo o problema, desenho a estratégia de marca e de operação e provo o resultado com dado.",
    "about.p2": "Conduzi, do diagnóstico à aprovação de lideranças sêniores, o <b>rollout nacional de um projeto de customer experience em 762 academias Smart Fit</b>, sem investimento incremental. Hoje respondo pelo ciclo end-to-end de <b>3 contas simultâneas</b> em branding, planejamento e performance, e construo agentes e MVPs com Claude Code, Python e LLMs via API.",
    "about.p3": "Atuo como brand strategist e AI product builder. Meu próximo passo é <b>management</b>: liderar times, operações e decisões de negócio com marca, dado e produto.",
    "about.quote": "Eu penso o negócio, provo com dado e construo o produto que faz a decisão acontecer.",
    "toc.desc": ["onde eu trabalhei", "problema, o que eu fiz e o número", "produtos que construí com IA", "meus princípios na prática", "o que eu opero no dia a dia", "minha formação e certificados"],
    "num.lede": "Os números que eu entreguei, com fonte e escopo declarados em cada case.",
    "exp.lede": "Três operações em que respondi por escopo, decisão e resultado. Em cada uma, mostro o que fiz, o principal desafio e o número.",
    "cases.lede": "Os cases que melhor mostram como eu penso negócio: a situação, o que eu fiz e o resultado, com a fonte de cada número.",
    "cases.cards": [["case-sf", "Smart Fit × Olimpíadas de Paris 2024", "Reverti uma crise de reputação em escala nacional com customer experience e zero de mídia incremental.", "−60 pontos percentuais de detração", "sky"],
                    ["case-mc", "McDonald's × Sabrina Carpenter × GRAMMYs", "Identifiquei a janela de trendjacking com brand safety, numa conta fora do escopo do meu time.", "100% aprovado no primeiro envio", "pink"],
                    ["case-feed", "Feed padronizado, alcance triplicado", "Padronizei o feed e a rotina de analytics de uma das contas da Camila.", "+213% de alcance", "lime"],
                    ["case-prisma", "Prêmio Prisma", "Conduzi 10 jurados e palestrantes com o rigor de quem cuida de cliente.", "10 convidados", "lilac"]],
    "c2.sit": "Respondo por três contas simultâneas, em segmentos distintos, com cerca de <b>60 ativos de performance por mês</b>. O desafio comum: consistência de marca e volume, sem perder resultado.",
    "c5.sit": "No Prêmio Prisma, um prêmio universitário em primeira edição e sem histórico, eu precisava que profissionais do mercado aceitassem o convite para julgar e palestrar.",
    "c5.ph1": "A equipe do Prêmio Prisma no dia do evento",
    "pr.lede": "Construo produtos digitais de ponta a ponta com IA generativa: especifico requisitos e regras de negócio, desenvolvo com Claude Code e Python, integro LLMs via API e publico em nuvem. A IA acelera a engenharia; a decisão de produto, a lógica de negócio e a validação ficam comigo.",
    "fs.what": "Criei um agente que monitora as tarifas aéreas de qualquer rota definida pelo usuário, calcula o custo total da viagem (tarifa, bagagem, assento e abatimento com pontos) e <b>decide sozinho quando disparar o alerta</b>, que chega pelo Telegram.",
    "fs.arch": ["Montei um pipeline serverless em <b>GitHub Actions</b>: cron jobs nas janelas de virada tarifária, execução sob demanda e credenciais em GitHub Secrets",
                "Estruturei a coleta via <b>SerpApi (Google Flights)</b>: voos diretos, classes tarifárias, companhias e links de reserva",
                "Coloquei o raciocínio no <b>Gemini</b> (Google GenAI SDK), com descoberta dinâmica de modelos e fallback automático entre eles",
                "Validei as saídas com <b>structured outputs em Pydantic</b>: decisão de alerta, extração numérica e mensagem em HTML",
                "Criei uma memória de preços em JSON, versionada pelo próprio pipeline, que evita alertas duplicados e guarda as mínimas históricas por data",
                "Desenhei para <b>resiliência e FinOps</b>: fallback determinístico em Python e frequência calibrada à cota gratuita da API de voos"],
    "qz.what": "Construí do zero, com o Claude como agente de desenvolvimento, um produto funcional para <b>reduzir o risco de escolha do consumidor</b>.",
    "qz.list": ["Desenhei um motor <b>determinístico</b> por distância euclidiana ponderada: sem IA em tempo de execução e sem backend",
                "Montei o catálogo de 25 SKUs com dados extraídos das embalagens por visão computacional e preço calculado por xícara",
                "Propus uma ativação física: “O Provador”"],
    "rf.what": "Criei para o meu dia a dia: transforma direcionamento criativo em referências visuais, com o racional de cada uma, e reduz o retrabalho entre atendimento e criação.",
    "how.lede": "Seis princípios que guiam como eu trabalho, cada um com uma prova concreta.",
    "sk.lede": "As ferramentas e os métodos que eu uso no dia a dia em comunicação, marca, dados, IA e operação. Cada um aparece em algum case ou projeto.",
    "lead.lede": "Liderança que construí em paralelo à faculdade e ao trabalho, sempre com escopo claro e crédito ao time.",
    "ct.lede": "Me chama para conversar sobre marca, dados, IA, produto ou operação. Respondo rápido em português, inglês ou espanhol.",
    "ct.k": ["E-mail", "WhatsApp", "LinkedIn", "Portfólio"],
    "ct.write": "Escrever e-mail",
    "edu.adm.p": "Fui aprovado com <b>bolsa por mérito acadêmico</b> para Major em Marketing em duas instituições dos Estados Unidos.",
    "edu.tcc.p": "Planejamento de Comunicação: Barraca do Lôro. Construí com a Agência Farol o planejamento estratégico de comunicação e marketing para posicionar o beach club, fundado em 1995, como primeira escolha de turistas em Salvador. Foi a <b>primeira distinção concedida a um TCC do curso desde 2022</b>.",

    # formulário de e-mail
    "mf.title": "Me manda um e-mail",
    "mf.lede": "Escreve aqui e a mensagem chega direto na minha caixa de entrada.",
    "mf.from": "Seu e-mail", "mf.fromPh": "voce@empresa.com",
    "mf.subject": "Assunto", "mf.subjectPh": "Sobre o que vamos conversar?",
    "mf.msg": "Mensagem", "mf.msgPh": "Conta o contexto, o desafio e o prazo.",
    "mf.send": "Enviar", "mf.sending": "Enviando…",
    "mf.ok": "Mensagem enviada. Te respondo em breve.",
    "mf.err": "Não consegui enviar agora.",
    "mf.alt": "Abrir no meu app de e-mail",
    "mf.copy": "Copiar endereço",
    "mf.bad": ["Confere o seu e-mail.", "Falta o assunto.", "Escreve a mensagem."],
    "mf.close": "Fechar",
}

EN3 = {
    "nav.about": "About", "nav.exp": "Experience", "nav.cases": "Cases", "nav.projects": "Projects",
    "nav.how": "How I work", "nav.skills": "Skills", "nav.lead": "Leadership", "nav.edu": "Education", "nav.contact": "Contact",
    "t.cases": "cases",
    "toc": [["experience", "#experience", "sky"], ["cases", "#cases", "lime"], ["projects", "#projects", "pink"],
            ["how I work", "#how", "yellow"], ["skills", "#skills", "lilac"], ["education", "#education", "orange"]],
    "about.folders": ["linkedin", "cases", "projects", "contact"],

    "meta.desc": "Vitor Guedes's portfolio: communication, brand strategy, MarTech, data, AI and product, focused on business and management. Cases Smart Fit × Paris Olympics 2024, McDonald's × GRAMMYs, FlightS and Projeto ANT.",
    "alt.hero": "Vitor in motion on the beach, a blurred photo",
    "hero.desc": "I work where communication, brand strategy, data and AI turn into business results. I build brands, operations and products, owning everything from diagnosis to the number.",
    "hero.mail": "Email",
    "hero.sideL": ["Insight into decisions.", "I diagnose, build the business case and take it to rollout."],
    "hero.sideR": ["Brands, accounts, products.", "8 brands · 3 accounts · 3 MVPs"],
    "brands.label": "Brands and teams across my work and cases",

    "about.p1": "I'm a communication and brand strategy professional grounded in MarTech, data and AI. I always start with the business: I understand the problem, design the brand and operating strategy and prove the result with data.",
    "about.p2": "From diagnosis to senior leadership approval, I led the <b>nationwide rollout of a customer experience project across 762 Smart Fit gyms</b>, with no incremental investment. Today I own the end-to-end cycle of <b>3 concurrent accounts</b> across branding, planning and performance, and I build agents and MVPs with Claude Code, Python and LLMs via API.",
    "about.p3": "I work as a brand strategist and AI product builder. My next step is <b>management</b>: leading teams, operations and business decisions with brand, data and product.",
    "about.quote": "I think through the business, prove it with data and build the product that makes the decision happen.",
    "toc.desc": ["where I've worked", "problem, what I did and the number", "products I built with AI", "my principles in practice", "what I run day to day", "my degree and certificates"],
    "num.lede": "The numbers I delivered, with source and scope stated in each case.",
    "exp.lede": "Three operations where I owned scope, decisions and results. For each one: what I did, the main challenge and the number.",
    "cases.lede": "The cases that best show how I think about business: the situation, what I did and the result, with the source of every number.",
    "cases.cards": [["case-sf", "Smart Fit × Paris Olympics 2024", "I reversed a nationwide reputation crisis with customer experience and zero incremental media.", "−60 percentage points of detraction", "sky"],
                    ["case-mc", "McDonald's × Sabrina Carpenter × GRAMMYs", "I spotted a trendjacking window with brand safety, on an account outside my team's scope.", "100% approved on first submission", "pink"],
                    ["case-feed", "Standardized feed, reach tripled", "I standardized the feed and the analytics routine of one of Camila's accounts.", "+213% reach", "lime"],
                    ["case-prisma", "Prisma Award", "I managed 10 judges and speakers with the rigor of client service.", "10 guests", "lilac"]],
    "c2.sit": "I own three concurrent accounts across distinct segments, with about <b>60 performance assets per month</b>. The shared challenge: brand consistency and volume without losing results.",
    "c5.sit": "At the Prisma Award, a first-edition university award with no track record, I needed industry professionals to accept the invitation to judge and speak.",
    "c5.ph1": "The Prisma Award team on event day",
    "pr.lede": "I build digital products end to end with generative AI: I specify requirements and business rules, develop with Claude Code and Python, integrate LLMs via API and deploy to the cloud. AI speeds up the engineering; product decisions, business logic and validation stay with me.",
    "fs.what": "I built an agent that tracks airfares on any route the user sets, calculates the total trip cost (fare, baggage, seat and points discount) and <b>decides on its own when to fire the alert</b>, delivered on Telegram.",
    "fs.arch": ["I set up a serverless pipeline on <b>GitHub Actions</b>: cron jobs in fare-change windows, on-demand runs and credentials in GitHub Secrets",
                "I structured data collection via <b>SerpApi (Google Flights)</b>: direct flights, fare classes, airlines and booking links",
                "I put the reasoning on <b>Gemini</b> (Google GenAI SDK), with dynamic model discovery and automatic fallback between models",
                "I validated outputs with <b>Pydantic structured outputs</b>: alert decision, numeric extraction and HTML message",
                "I created a JSON price memory, versioned by the pipeline itself, that prevents duplicate alerts and stores historical lows by date",
                "I designed for <b>resilience and FinOps</b>: deterministic Python fallback and run frequency calibrated to the flight API's free tier"],
    "qz.what": "I built a working product from scratch, with Claude as my development agent, to <b>reduce the consumer's risk of choosing wrong</b>.",
    "qz.list": ["I designed a <b>deterministic</b> engine using weighted Euclidean distance: no AI at runtime and no backend",
                "I assembled a 25-SKU catalog with data extracted from packaging via computer vision and price calculated per cup",
                "I proposed a physical activation: “The Fitting Room”"],
    "rf.what": "I built it for my own day-to-day work: it turns creative direction into visual references, each with its rationale, and cuts rework between account management and creative.",
    "how.lede": "Six principles that guide how I work, each backed by concrete proof.",
    "sk.lede": "The tools and methods I use day to day across communication, brand, data, AI and operations. Each one shows up in a case or project.",
    "lead.lede": "Leadership I built alongside college and work, always with clear scope and credit to the team.",
    "ct.lede": "Reach out to talk about brand, data, AI, product or operations. I reply quickly in Portuguese, English or Spanish.",
    "ct.k": ["Email", "WhatsApp", "LinkedIn", "Portfolio"],
    "ct.write": "Write an email",
    "edu.adm.p": "I was admitted with <b>merit-based scholarships</b> for a Major in Marketing at two U.S. institutions.",
    "edu.tcc.p": "Marketing Communication Strategy Plan for Barraca do Lôro. With Agência Farol, I built the strategic communication and marketing plan to position the beach club, founded in 1995, as tourists' first choice in Salvador. It was the <b>program's first distinction awarded to a capstone since 2022</b>.",

    "mf.title": "Send me an email",
    "mf.lede": "Write here and the message lands straight in my inbox.",
    "mf.from": "Your email", "mf.fromPh": "you@company.com",
    "mf.subject": "Subject", "mf.subjectPh": "What would you like to talk about?",
    "mf.msg": "Message", "mf.msgPh": "Share the context, the challenge and the timeline.",
    "mf.send": "Send", "mf.sending": "Sending…",
    "mf.ok": "Message sent. I'll get back to you soon.",
    "mf.err": "I couldn't send it right now.",
    "mf.alt": "Open in my email app",
    "mf.copy": "Copy address",
    "mf.bad": ["Check your email address.", "Add a subject.", "Write your message."],
    "mf.close": "Close",
}

ES3 = {
    "nav.about": "Sobre mí", "nav.exp": "Experiencia", "nav.cases": "Cases", "nav.projects": "Proyectos",
    "nav.how": "Cómo trabajo", "nav.skills": "Skills", "nav.lead": "Liderazgo", "nav.edu": "Formación", "nav.contact": "Contacto",
    "t.about": "sobre mí", "t.toc": "índice", "t.impact": "impacto", "t.exp": "experiencia", "t.cases": "cases",
    "t.projects": "proyectos", "t.how": "cómo trabajo", "t.skills": "skills", "t.lead": "liderazgo",
    "t.edu": "formación", "t.contact": "contacto",
    "toc": [["experiencia", "#experience", "sky"], ["cases", "#cases", "lime"], ["proyectos", "#projects", "pink"],
            ["cómo trabajo", "#how", "yellow"], ["skills", "#skills", "lilac"], ["formación", "#education", "orange"]],
    "exp.tab": "EXPERIENCIA", "pr.tab": "PROYECTO",
    "about.folders": ["linkedin", "cases", "proyectos", "contacto"],

    "meta.desc": "Portafolio de Vitor Guedes: comunicación, brand strategy, MarTech, datos, IA y producto, con foco en negocio y management. Cases Smart Fit × Juegos Olímpicos de París 2024, McDonald's × GRAMMYs, FlightS y Proyecto ANT.",
    "alt.hero": "Vitor en movimiento en la playa, foto movida",
    "hero.desc": "Trabajo donde la comunicación, el brand strategy, los datos y la IA se convierten en resultados de negocio. Construyo marcas, operaciones y productos con ownership del diagnóstico al número.",
    "hero.mail": "E-mail",
    "hero.sideL": ["Insight en decisión.", "Diagnostico, armo el business case y lo llevo al rollout."],
    "hero.sideR": ["Marcas, cuentas y productos.", "8 marcas · 3 cuentas · 3 MVPs"],
    "brands.label": "Marcas y equipos en mis trabajos y cases",

    "about.p1": "Soy profesional de comunicación y brand strategy, con base en MarTech, datos e IA. Siempre empiezo por el negocio: entiendo el problema, diseño la estrategia de marca y de operación y demuestro el resultado con datos.",
    "about.p2": "Conduje, del diagnóstico a la aprobación de liderazgos sénior, el <b>despliegue nacional de un proyecto de customer experience en 762 gimnasios Smart Fit</b>, sin inversión incremental. Hoy respondo por el ciclo end-to-end de <b>3 cuentas simultáneas</b> en branding, planificación y performance, y construyo agentes y MVPs con Claude Code, Python y LLMs vía API.",
    "about.p3": "Trabajo como brand strategist y AI product builder. Mi próximo paso es <b>management</b>: liderar equipos, operaciones y decisiones de negocio con marca, datos y producto.",
    "about.quote": "Pienso el negocio, lo demuestro con datos y construyo el producto que hace que la decisión suceda.",
    "toc.desc": ["dónde trabajé", "problema, lo que hice y el número", "productos que construí con IA", "mis principios en la práctica", "lo que opero en el día a día", "mi formación y certificados"],
    "num.lede": "Los números que entregué, con fuente y alcance declarados en cada case.",
    "exp.lede": "Tres operaciones en las que respondí por alcance, decisiones y resultados. En cada una muestro lo que hice, el principal desafío y el número.",
    "cases.lede": "Los cases que mejor muestran cómo pienso el negocio: la situación, lo que hice y el resultado, con la fuente de cada número.",
    "cases.cards": [["case-sf", "Smart Fit × Juegos Olímpicos de París 2024", "Revertí una crisis de reputación a escala nacional con customer experience y cero medios incrementales.", "−60 puntos porcentuales de detracción", "sky"],
                    ["case-mc", "McDonald's × Sabrina Carpenter × GRAMMYs", "Identifiqué la ventana de trendjacking con brand safety, en una cuenta fuera del alcance de mi equipo.", "100% aprobado en el primer envío", "pink"],
                    ["case-feed", "Feed estandarizado, alcance triplicado", "Estandaricé el feed y la rutina de analytics de una de las cuentas de Camila.", "+213% de alcance", "lime"],
                    ["case-prisma", "Premio Prisma", "Conduje a 10 jurados y ponentes con el rigor de quien atiende a un cliente.", "10 invitados", "lilac"]],
    "c2.sit": "Respondo por tres cuentas simultáneas, en segmentos distintos, con cerca de <b>60 activos de performance al mes</b>. El desafío común: consistencia de marca y volumen sin perder resultados.",
    "c5.sit": "En el Premio Prisma, un premio universitario en su primera edición y sin trayectoria, necesitaba que profesionales del mercado aceptaran la invitación para ser jurados y dar charlas.",
    "c5.ph1": "El equipo del Premio Prisma el día del evento",
    "pr.lede": "Construyo productos digitales de punta a punta con IA generativa: especifico requisitos y reglas de negocio, desarrollo con Claude Code y Python, integro LLMs vía API y publico en la nube. La IA acelera la ingeniería; la decisión de producto, la lógica de negocio y la validación quedan conmigo.",
    "fs.what": "Creé un agente que monitorea las tarifas aéreas de cualquier ruta definida por el usuario, calcula el costo total del viaje (tarifa, equipaje, asiento y descuento con puntos) y <b>decide solo cuándo disparar la alerta</b>, que llega por Telegram.",
    "fs.arch": ["Monté un pipeline serverless en <b>GitHub Actions</b>: cron jobs en las ventanas de cambio tarifario, ejecución bajo demanda y credenciales en GitHub Secrets",
                "Estructuré la recolección vía <b>SerpApi (Google Flights)</b>: vuelos directos, clases tarifarias, aerolíneas y enlaces de reserva",
                "Puse el razonamiento en <b>Gemini</b> (Google GenAI SDK), con descubrimiento dinámico de modelos y fallback automático entre ellos",
                "Validé las salidas con <b>structured outputs en Pydantic</b>: decisión de alerta, extracción numérica y mensaje en HTML",
                "Creé una memoria de precios en JSON, versionada por el propio pipeline, que evita alertas duplicadas y guarda los mínimos históricos por fecha",
                "Diseñé para <b>resiliencia y FinOps</b>: fallback determinístico en Python y frecuencia calibrada a la cuota gratuita de la API de vuelos"],
    "qz.what": "Construí desde cero, con Claude como agente de desarrollo, un producto funcional para <b>reducir el riesgo de elección del consumidor</b>.",
    "qz.list": ["Diseñé un motor <b>determinístico</b> por distancia euclidiana ponderada: sin IA en tiempo de ejecución y sin backend",
                "Armé el catálogo de 25 SKUs con datos extraídos de los empaques por visión computacional y precio calculado por taza",
                "Propuse una activación física: “El Probador”"],
    "rf.what": "La creé para mi día a día: convierte la dirección creativa en referencias visuales, con el racional de cada una, y reduce el retrabajo entre atención al cliente y creación.",
    "how.lede": "Seis principios que guían cómo trabajo, cada uno con una prueba concreta.",
    "sk.lede": "Las herramientas y los métodos que uso en el día a día en comunicación, marca, datos, IA y operación. Cada uno aparece en algún case o proyecto.",
    "lead.lede": "Liderazgo que construí en paralelo a la universidad y al trabajo, siempre con alcance claro y crédito al equipo.",
    "ct.lede": "Escríbeme para hablar de marca, datos, IA, producto u operación. Respondo rápido en portugués, inglés o español.",
    "ct.k": ["E-mail", "WhatsApp", "LinkedIn", "Portafolio"],
    "ct.write": "Escribir e-mail",
    "edu.adm.p": "Fui admitido con <b>beca por mérito académico</b> para Major en Marketing en dos instituciones de Estados Unidos.",
    "edu.tcc.p": "Plan de Comunicación: Barraca do Lôro. Con la Agência Farol construí el plan estratégico de comunicación y marketing para posicionar el beach club, fundado en 1995, como primera opción de los turistas en Salvador. Fue la <b>primera distinción otorgada a una tesis del programa desde 2022</b>.",

    "mf.title": "Escríbeme un e-mail",
    "mf.lede": "Escribe aquí y el mensaje llega directo a mi bandeja de entrada.",
    "mf.from": "Tu e-mail", "mf.fromPh": "tu@empresa.com",
    "mf.subject": "Asunto", "mf.subjectPh": "¿De qué quieres hablar?",
    "mf.msg": "Mensaje", "mf.msgPh": "Cuéntame el contexto, el desafío y el plazo.",
    "mf.send": "Enviar", "mf.sending": "Enviando…",
    "mf.ok": "Mensaje enviado. Te respondo pronto.",
    "mf.err": "No pude enviarlo ahora.",
    "mf.alt": "Abrir en mi app de correo",
    "mf.copy": "Copiar dirección",
    "mf.bad": ["Revisa tu e-mail.", "Falta el asunto.", "Escribe el mensaje."],
    "mf.close": "Cerrar",
}

# listas de experiência em primeira pessoa
JOBS_LIST = {
    "pt": [
        ["Conduzo o ciclo end-to-end de brand strategy, atendimento e planejamento de <b>3 contas simultâneas</b>: diagnóstico, briefing, execução, KPIs e aprovação com o cliente",
         "Estruturei a régua de conteúdo e a rotina de analytics que sustentam <b>~60 ativos de performance por mês</b>, com foco em conversão e consistência de marca",
         "Transformo dados de audiência em plano de ação: horários de pico e priorização por impacto e esforço",
         "Uso IA generativa no meu workflow, com uma ferramenta própria de referências criativas"],
        ["Fiz social listening, análise de sentimento e classificação de interações no Buzzmonitor para <b>8 marcas</b> do ecossistema Smart Fit e Bio Ritmo",
         "Atuei em gestão de crise e reporte gerencial de risco",
         "Estive à frente dos cases Smart Fit × Olimpíadas de Paris 2024 e McDonald's × Sabrina Carpenter × GRAMMYs"],
        ["Coordenei demandas, prazos e controle de qualidade (QA) de múltiplos clientes junto à direção, além de campanhas multiplataforma",
         "Estruturei o checklist de revisão pré-veiculação e o ponto único de aprovação",
         "Resolvi um gargalo crítico numa campanha internacional com go-live no mesmo dia: adaptei o conteúdo para o inglês, preservando o posicionamento global da marca"],
    ],
    "en": [
        ["I own the end-to-end brand strategy, account management and planning cycle for <b>3 concurrent accounts</b>: diagnosis, briefing, execution, KPIs and client approval",
         "I structured the content cadence and analytics routine that sustain <b>~60 performance assets per month</b>, focused on conversion and brand consistency",
         "I turn audience data into an action plan: peak-hour posting and prioritization by impact and effort",
         "I use generative AI in my workflow, with my own creative references tool"],
        ["I ran social listening, sentiment analysis and interaction classification in Buzzmonitor for <b>8 brands</b> in the Smart Fit and Bio Ritmo ecosystem",
         "I worked on crisis management and risk reporting to management",
         "I led the Smart Fit × Paris Olympics 2024 and McDonald's × Sabrina Carpenter × GRAMMYs cases"],
        ["I coordinated demands, deadlines and quality assurance (QA) across multiple clients alongside agency leadership, plus multiplatform campaigns",
         "I structured the pre-launch review checklist and a single point of approval",
         "I solved a critical bottleneck in an international campaign with same-day go-live: I adapted the content into English, preserving the brand's global positioning"],
    ],
    "es": [
        ["Conduzco el ciclo end-to-end de brand strategy, atención al cliente y planificación de <b>3 cuentas simultáneas</b>: diagnóstico, briefing, ejecución, KPIs y aprobación con el cliente",
         "Estructuré la cadencia de contenido y la rutina de analytics que sostienen <b>~60 activos de performance al mes</b>, con foco en conversión y consistencia de marca",
         "Convierto los datos de audiencia en plan de acción: horarios pico y priorización por impacto y esfuerzo",
         "Uso IA generativa en mi workflow, con una herramienta propia de referencias creativas"],
        ["Hice social listening, análisis de sentimiento y clasificación de interacciones en Buzzmonitor para <b>8 marcas</b> del ecosistema Smart Fit y Bio Ritmo",
         "Trabajé en gestión de crisis y reporte gerencial de riesgo",
         "Estuve al frente de los cases Smart Fit × Juegos Olímpicos de París 2024 y McDonald's × Sabrina Carpenter × GRAMMYs"],
        ["Coordiné demandas, plazos y control de calidad (QA) de múltiples clientes junto a la dirección, además de campañas multiplataforma",
         "Estructuré el checklist de revisión previa a la publicación y el punto único de aprobación",
         "Resolví un cuello de botella crítico en una campaña internacional con go-live el mismo día: adapté el contenido al inglés, preservando el posicionamiento global de la marca"],
    ],
}
LEAD_FAROL = {
    "pt": "Cofundei uma agência estudantil e estruturei posicionamento, modelo de operação e processo de entrega desde a fundação.",
    "en": "I co-founded a student agency and structured its positioning, operating model and delivery process from day one.",
    "es": "Cofundé una agencia estudiantil y estructuré el posicionamiento, el modelo operativo y el proceso de entrega desde su fundación.",
}
LEAD_GALAXIA = {
    "en": "I led operations alongside the student advisors, managing strategic demand and coordinating the production of campaigns and marketing initiatives.",
    "es": None, "pt": None,
}
LEAD_PRISMA = {
    "en": "I managed the 10 invited judges and speakers and co-directed Programming Coordination. The relationship built there led to my role as a brand strategist.",
    "es": None, "pt": None,
}

UNUSED3 = ["hero.badge", "hero.motto", "hero.colorhint", "hero.tagC", "hero.call", "ct.call", "ct.m", "c5.ph2", "c5.ph3"]


def apply(d, lang):
    d.update(COMMON3)
    d.update({"pt": PT3, "en": EN3, "es": ES3}[lang])
    for i, lst in enumerate(JOBS_LIST[lang]): d["jobs"][i]["list"] = lst
    d["lead"][0][2] = LEAD_FAROL[lang]
    if LEAD_GALAXIA[lang]: d["lead"][1][2] = LEAD_GALAXIA[lang]
    if LEAD_PRISMA[lang]: d["lead"][2][2] = LEAD_PRISMA[lang]
    for k in UNUSED3: d.pop(k, None)
    return d


# ---------------- v4: ajustes de 30/11
V4 = {
    "pt": {
        "about.p1": "Sou profissional de comunicação e brand strategy, com base em MarTech, dados e IA. Começo sempre pelo negócio: entendo o problema, desenho a estratégia e provo o resultado com dado.",
        "about.p2": "Sou o clássico gen Z que já nasceu no digital: ligava o computador antes mesmo de falar e escrever, e hoje sou heavy user de redes sociais. Sou uma enciclopédia do mundo automotivo, vivo imerso em cultura pop e sou apaixonado pela sétima arte.",
        "about.p3": "Audiófilo amador e music lover, tento reproduzir no teclado e no GarageBand tudo o que ouço. Amo encarar desafios que me levem para áreas que ainda não domino, e liderar sempre foi natural para mim.",
        "c5.ph1": "Agência Farol no Prêmio Prisma",
        "ct.rights": "Vitor Guedes · 2026",
        "win.title": "@vitorrrguedesss",
        "fs.sign": ["Decolagem", "Pouso", "Portão", "Painel de voos", "Rota do alerta", "no horário"],
    },
    "en": {
        "about.p1": "I'm a communication and brand strategy professional grounded in MarTech, data and AI. I always start with the business: I understand the problem, design the strategy and prove the result with data.",
        "about.p2": "I'm the classic Gen Z who was born digital: I was turning on the computer before I could talk or write, and today I'm a heavy social media user. I'm a walking encyclopedia of the automotive world, fully immersed in pop culture and passionate about film.",
        "about.p3": "An amateur audiophile and music lover, I try to play everything I hear on the keyboard and in GarageBand. I love taking on challenges that push me into areas I don't know yet, and leading has always come naturally to me.",
        "c5.ph1": "Agência Farol at the Prisma Award",
        "ct.rights": "Vitor Guedes · 2026",
        "win.title": "@vitorrrguedesss",
        "fs.sign": ["Takeoff", "Landing", "Gate", "Flight board", "Alert route", "on time"],
    },
    "es": {
        "about.p1": "Soy profesional de comunicación y brand strategy, con base en MarTech, datos e IA. Siempre empiezo por el negocio: entiendo el problema, diseño la estrategia y demuestro el resultado con datos.",
        "about.p2": "Soy el clásico gen Z que nació en lo digital: encendía la computadora antes de hablar y escribir, y hoy soy heavy user de redes sociales. Soy una enciclopedia del mundo automotriz, vivo inmerso en la cultura pop y soy un apasionado del séptimo arte.",
        "about.p3": "Audiófilo aficionado y music lover, intento tocar en el teclado y en GarageBand todo lo que escucho. Me encanta asumir desafíos que me lleven a áreas que todavía no domino, y liderar siempre me ha salido de forma natural.",
        "c5.ph1": "Agência Farol en el Premio Prisma",
        "ct.rights": "Vitor Guedes · 2026",
        "win.title": "@vitorrrguedesss",
        "fs.sign": ["Despegue", "Aterrizaje", "Puerta", "Panel de vuelos", "Ruta de la alerta", "a tiempo"],
    },
}
UNUSED4 = ["about.quote", "edu.tcc.adv", "alt.sobre"]

_apply3 = apply
def apply(d, lang):
    d = _apply3(d, lang)
    d.update(V4[lang])
    for k in UNUSED4: d.pop(k, None)
    return d
