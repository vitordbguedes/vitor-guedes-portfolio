# -*- coding: utf-8 -*-
"""Conteúdo do portfólio em PT, EN e ES. Reaproveita os textos validados e acrescenta a nova estrutura."""
import copy
from old_pt import PT as OP
from old_en import EN as OE
from old_es import ES as OS

REUSE = [k for k in OP if k.split('.')[0] in ('lab', 'c1', 'c2', 'c3', 'c4', 'c5', 'pz', 'ch', 'fs', 'ant', 'al', 'ne', 'tr', 'qz', 'rf', 'ct', 'edu')
         or k in ('html.lang', 'nav.menu', 'nav.close', 'nav.lang', 'nav.skip', 'pr.lede', 'pr.new', 'pr.stack', 'jobs', 'sk.groups', 'sk.langs', 'how', 'how.proof', 'how.flip', 'lead', 'alt.sobre')]

# ---------------------------------------------------------------- comum (inglês em todos os idiomas)
COMMON = {
  "nav.about": "About", "nav.exp": "Experience", "nav.cases": "Cases", "nav.projects": "Projects", "nav.how": "How I work",
  "nav.skills": "Skills", "nav.lead": "Leadership", "nav.edu": "Education", "nav.contact": "Contact",
  "hero.sub": "Strategy, marketing<br><i>&amp;</i> AI products.",
  "hero.badge": "STRATEGY ✦ MARKETING ✦ AI PRODUCTS ✦ MANAGEMENT ✦ ",
  "hero.tagA": "Brand Strategist", "hero.tagB": "AI Product Builder", "hero.tagC": "next → Management",
  "hero.cursor": "Vitor",
  "brands": ["Smart Fit", "Bio Ritmo", "McDonald's", "Elife", "Camila Marketing", "Hoom Interativa"],
  "t.about": "about me", "t.toc": "table of content", "t.impact": "impact", "t.exp": "experience", "t.cases": "selected cases",
  "t.projects": "projects", "t.how": "how I work", "t.skills": "skills", "t.lead": "leadership", "t.edu": "education", "t.contact": "contact",
  "toc": [["experience", "#experience", "sky"], ["cases", "#cases", "lime"], ["projects", "#projects", "pink"], ["how I work", "#how", "yellow"], ["skills", "#skills", "lilac"], ["education", "#education", "orange"]],
  "exp.tab": "EXPERIENCE",
  "pr.tab": "PROJECT",
  "case.tab": "CASE",
}

# ---------------------------------------------------------------- PT
PT_NEW = {
  "meta.title": "Vitor Guedes — Strategy, Marketing & AI Products",
  "meta.desc": "Portfólio de Vitor Guedes: brand strategy, dados e produtos com IA generativa, com foco em management. Cases Smart Fit × Olimpíadas de Paris 2024, McDonald's × GRAMMYs, FlightS e Projeto ANT.",
  "alt.hero": "Vitor de camisa de linho azul-clara e óculos, sorrindo",
  "hero.desc": "Profissional de marketing e estratégia que constrói produtos com IA. Conecto marca, dados e tecnologia para transformar insight em decisão de negócio, com ownership do diagnóstico ao resultado.",
  "hero.work": "Ver meu trabalho", "hero.li": "LinkedIn", "hero.wa": "WhatsApp", "hero.call": "Ligar",
  "hero.sideL": ["Insight em decisão.", "Diagnóstico, business case e rollout."],
  "hero.sideR": ["Marcas, contas e produtos.", "8 marcas · 3 contas · 3 MVPs"],
  "hero.trust": "Marcas no meu trabalho",
  "hero.trustv": "Smart Fit, Bio Ritmo e McDonald's",
  "hero.motto": "Menos ruído.<br>Mais decisão.",
  "hero.colorhint": "passe o mouse para ver em cor",
  "ring": [["Strategy", "posicionamento e business case"], ["Data", "KPIs com fonte e escopo"], ["AI Products", "agentes e MVPs, da spec ao deploy"], ["Management", "stakeholders, times e prazos"], ["Marketing", "brand, CRM e performance"]],
  "brands.label": "Marcas e times no meu trabalho",

  "num.lede": "Os números que sustentam este portfólio, com fonte e escopo declarados em cada case.",
  "num": [
    ["762", "", "", "academias no rollout nacional da ativação", "Smart Fit × Olimpíadas de Paris 2024"],
    ["60", "−", "", "pontos percentuais de detração: de 80% para menos de 20%", "Buzzmonitor · Elife"],
    ["90", "~", "%", "de sentimento positivo ao fim do período", "Buzzmonitor · Elife"],
    ["2", "", "×", "produtividade: de 60 para 120 interações por analista ao dia", "Operação de CRM · Elife"],
    ["0", "R$ ", "", "de investimento incremental em mídia", "Ativação com as TVs já instaladas"],
    ["213", "+", "%", "de alcance em uma das contas, de julho a setembro de 2026", "Meta Business Suite · Camila"],
    ["698", "+", "%", "de interações na mesma conta e no mesmo período", "Meta Business Suite · Camila"],
    ["1024", "", "", "combinações na calibração do motor de recomendação", "Quiz de Cápsulas · protótipo autoral"],
  ],
  "num.note": "Aproximações aparecem com “~”. Dados simulados aparecem marcados como simulados.",

  "about.p1": "Sou profissional de Comunicação, MarTech e Publicidade. Integro <b>brand strategy, dados e produtos com IA generativa</b> para transformar dado em decisão de negócio.",
  "about.p2": "Conduzi, do diagnóstico à aprovação de lideranças sêniores, o <b>rollout nacional de um projeto de customer experience em 762 academias Smart Fit</b>, sem investimento incremental. Hoje respondo pelo ciclo end-to-end de <b>3 contas simultâneas</b> e construo agentes e MVPs com Claude Code, Python e LLMs via API.",
  "about.p3": "Brand strategist e AI product builder no dia a dia. <b>Próximo passo: management</b>, liderando times e decisões de negócio com dado e produto.",
  "about.quote": "Penso o negócio, provo com dado e construo o produto que faz a decisão acontecer.",
  "about.langs.h": "Idiomas",
  "about.langs": [["Inglês", "C2 · EF English Test 100%"], ["Espanhol", "B1"], ["Francês", "A1"], ["Italiano", "A1"]],
  "about.tools": "Stack do dia a dia",
  "about.folders": ["linkedin", "cases", "projects", "contact"],
  "about.menu": ["Diagnosticar", "Decidir", "Construir", "Medir"],
  "about.beta": "versão beta",
  "toc.desc": ["onde trabalhei", "problema, ação e número", "produtos com IA", "princípios na prática", "o que eu opero", "formação e certificados"],

  "exp.lede": "Três operações reais. Em cada uma: escopo, o que eu fiz, o principal desafio e o resultado.",
  "exp.now": "atual",
  "exp.metrics": [["+213%", "de alcance em uma das contas, de julho a setembro de 2026"], ["762", "academias no rollout nacional, com queda de 60 pontos percentuais na detração"], ["100%", "das entregas dentro do SLA na campanha de internacionalização emergencial"]],

  "cases.lede": "Os cases que melhor mostram como eu penso: situação, o que eu fiz e o resultado, com fonte de cada número.",
  "cases.open": "Abrir case", "cases.close": "Fechar",
  "cases.cards": [
    ["case-sf", "Smart Fit × Olimpíadas de Paris 2024", "Customer experience e gestão de crise em escala nacional.", "−60 pontos percentuais de detração", "sky"],
    ["case-mc", "McDonald's × Sabrina Carpenter × GRAMMYs", "Trendjacking com brand safety, numa conta fora do escopo do meu time.", "100% aprovado no primeiro envio", "pink"],
    ["case-feed", "Feed padronizado, alcance triplicado", "Brand strategy, conteúdo e analytics em uma das contas da Camila.", "+213% de alcance", "lime"],
    ["case-prisma", "Prêmio Prisma", "Gestão de stakeholders: 10 jurados e palestrantes conduzidos.", "10 convidados", "lilac"],
  ],

  "pr.lede2": "Agentes, MVPs e protótipos que eu especifiquei, construí e coloquei no ar.",

  "how.lede": "Seis princípios que guiam o meu jeito de trabalhar, cada um com uma prova concreta.",
  "how6": ["Time antes do crédito", "Resultado de time é do time. Autoria, só do que eu fiz.", "Na Galáxia, liderei a operação de um time de 30 pessoas ao lado das discentes orientadoras. Na Agência Farol, cofundei uma agência estudantil com 8 integrantes e 9 clientes."],

  "sk.lede": "Ferramentas e métodos que eu uso no dia a dia, cada um com exemplo nos cases e projects.",
  "sk.groups.t": ["Strategy & Marketing", "AI & Product", "Data & Tech", "Management & Business"],
  "lead.lede": "Construída em paralelo à faculdade e ao trabalho, sempre com escopo claro e crédito ao time.",
  "lead.farol": "Agência estudantil: estruturei posicionamento, modelo de operação e processo de entrega desde a fundação.",

  "edu.tcc.h": "TCC · nota 10 com distinção",
  "edu.tcc.p": "Planejamento de Comunicação: Barraca do Lôro. Planejamento estratégico de comunicação e marketing para posicionar o beach club, fundado em 1995, como primeira escolha de turistas em Salvador. A <b>primeira distinção concedida a um TCC do curso desde 2022</b>.",
  "edu.tcc.adv": "Orientação: Prof. Dr. Leonardo Assunção Bião Almeida",

  "ct.lede": "Respondo rápido em português, inglês ou espanhol.",
  "ct.built": "Feito à mão em HTML, CSS e JavaScript, sem bibliotecas.",
}

# ---------------------------------------------------------------- EN
EN_NEW = {
  "meta.title": "Vitor Guedes — Strategy, Marketing & AI Products",
  "meta.desc": "Portfolio of Vitor Guedes: brand strategy, data and generative AI products, with a focus on management. Cases: Smart Fit × Paris Olympics 2024, McDonald's × GRAMMYs, FlightS and Project ANT.",
  "alt.hero": "Vitor in a light blue linen shirt and glasses, smiling",
  "hero.desc": "Marketing and strategy professional who builds AI products. I connect brand, data and technology to turn insight into business decisions, with ownership from diagnosis to result.",
  "hero.work": "See my work", "hero.li": "LinkedIn", "hero.wa": "WhatsApp", "hero.call": "Call",
  "hero.sideL": ["Insight into decisions.", "Diagnosis, business case and rollout."],
  "hero.sideR": ["Brands, accounts, products.", "8 brands · 3 accounts · 3 MVPs"],
  "hero.trust": "Brands in my work",
  "hero.trustv": "Smart Fit, Bio Ritmo and McDonald's",
  "hero.motto": "Less noise.<br>More decisions.",
  "hero.colorhint": "hover to see it in color",
  "ring": [["Strategy", "positioning and business case"], ["Data", "KPIs with source and scope"], ["AI Products", "agents and MVPs, spec to deploy"], ["Management", "stakeholders, teams and deadlines"], ["Marketing", "brand, CRM and performance"]],
  "brands.label": "Brands and teams in my work",

  "num.lede": "The numbers behind this portfolio, with source and scope stated in each case.",
  "num": [
    ["762", "", "", "gyms in the nationwide activation rollout", "Smart Fit × Paris Olympics 2024"],
    ["60", "−", "", "percentage points of detraction: from 80% to below 20%", "Buzzmonitor · Elife"],
    ["90", "~", "%", "positive sentiment by the end of the period", "Buzzmonitor · Elife"],
    ["2", "", "×", "productivity: from 60 to 120 interactions per analyst per day", "CRM operation · Elife"],
    ["0", "R$ ", "", "incremental media spend", "Activation using TVs already installed"],
    ["213", "+", "%", "reach on one account, July to September 2026", "Meta Business Suite · Camila"],
    ["698", "+", "%", "interactions on the same account and period", "Meta Business Suite · Camila"],
    ["1024", "", "", "combinations used to calibrate the recommendation engine", "Capsule Quiz · proprietary prototype"],
  ],
  "num.note": "Approximations are marked with “~”. Simulated data is labeled as simulated.",

  "about.p1": "I'm a Communications, MarTech and Advertising professional. I combine <b>brand strategy, data and generative AI products</b> to turn data into business decisions.",
  "about.p2": "I drove, from diagnosis to senior leadership approval, the <b>nationwide rollout of a customer experience initiative across 762 Smart Fit gyms</b> at zero incremental cost. Today I own the end-to-end cycle of <b>3 concurrent accounts</b> and build agents and MVPs with Claude Code, Python and LLMs via API.",
  "about.p3": "Brand strategist and AI product builder day to day. <b>Next step: management</b>, leading teams and business decisions with data and product.",
  "about.quote": "I think through the business, prove it with data and build the product that makes the decision happen.",
  "about.langs.h": "Languages",
  "about.langs": [["Portuguese", "Native"], ["English", "C2 · EF English Test 100%"], ["Spanish", "B1"], ["French", "A1"], ["Italian", "A1"]],
  "about.tools": "Everyday stack",
  "about.folders": ["linkedin", "cases", "projects", "contact"],
  "about.menu": ["Diagnose", "Decide", "Build", "Measure"],
  "about.beta": "beta version",
  "toc.desc": ["where I've worked", "problem, action, number", "AI products", "principles in practice", "what I operate", "degree and certificates"],

  "exp.lede": "Three real operations. For each: scope, what I did, the key challenge and the result.",
  "exp.now": "now",
  "exp.metrics": [["+213%", "reach on one account, July to September 2026"], ["762", "gyms in the nationwide rollout, with a 60 percentage point drop in detraction"], ["100%", "of deliverables within SLA in an emergency internationalization campaign"]],

  "cases.lede": "The cases that best show how I think: situation, what I did and the result, with the source of every number.",
  "cases.open": "Open case", "cases.close": "Close",
  "cases.cards": [
    ["case-sf", "Smart Fit × Paris Olympics 2024", "Customer experience and crisis management at national scale.", "−60 percentage points of detraction", "sky"],
    ["case-mc", "McDonald's × Sabrina Carpenter × GRAMMYs", "Trendjacking with brand safety, on an account outside my team's scope.", "100% approved on first submission", "pink"],
    ["case-feed", "Standardized feed, reach tripled", "Brand strategy, content and analytics on one of Camila's accounts.", "+213% reach", "lime"],
    ["case-prisma", "Prisma Award", "Stakeholder management: 10 judges and speakers.", "10 guests", "lilac"],
  ],

  "pr.lede2": "Agents, MVPs and prototypes I specified, built and shipped.",

  "how.lede": "Six principles that guide how I work, each with concrete proof.",
  "how6": ["Team before credit", "Team results belong to the team. I only claim what I did.", "At Galáxia, I led operations for a 30-person team alongside the student advisors. At Agência Farol, I co-founded a student agency with 8 members and 9 clients."],

  "sk.lede": "Tools and methods I use every day, each backed by an example in the cases and projects.",
  "sk.groups.t": ["Strategy & Marketing", "AI & Product", "Data & Tech", "Management & Business"],
  "lead.lede": "Built alongside college and work, always with clear scope and credit to the team.",
  "lead.farol": "Student agency: I structured its positioning, operating model and delivery process since its founding.",

  "edu.tcc.h": "Capstone · 10/10 with distinction",
  "edu.tcc.p": "Marketing Communication Strategy Plan for Barraca do Lôro, positioning the beach club, founded in 1995, as tourists' first choice in Salvador. The <b>program's first distinction awarded to a capstone since 2022</b>.",
  "edu.tcc.adv": "Advisor: Prof. Dr. Leonardo Assunção Bião Almeida",

  "ct.lede": "I reply quickly in Portuguese, English or Spanish.",
  "ct.built": "Handmade in HTML, CSS and JavaScript, no libraries.",
}

# ---------------------------------------------------------------- ES
ES_NEW = {
  "meta.title": "Vitor Guedes — Strategy, Marketing & AI Products",
  "meta.desc": "Portafolio de Vitor Guedes: brand strategy, datos y productos con IA generativa, con foco en management. Casos Smart Fit × Juegos Olímpicos de París 2024, McDonald's × GRAMMYs, FlightS y Proyecto ANT.",
  "alt.hero": "Vitor con camisa de lino celeste y gafas, sonriendo",
  "hero.desc": "Profesional de marketing y estrategia que construye productos con IA. Conecto marca, datos y tecnología para convertir insights en decisiones de negocio, con ownership del diagnóstico al resultado.",
  "hero.work": "Ver mi trabajo", "hero.li": "LinkedIn", "hero.wa": "WhatsApp", "hero.call": "Llamar",
  "hero.sideL": ["Insight en decisión.", "Diagnóstico, business case y despliegue."],
  "hero.sideR": ["Marcas, cuentas y productos.", "8 marcas · 3 cuentas · 3 MVPs"],
  "hero.trust": "Marcas en mi trabajo",
  "hero.trustv": "Smart Fit, Bio Ritmo y McDonald's",
  "hero.motto": "Menos ruido.<br>Más decisiones.",
  "hero.colorhint": "pasa el mouse para verla en color",
  "ring": [["Strategy", "posicionamiento y business case"], ["Data", "KPIs con fuente y alcance"], ["AI Products", "agentes y MVPs, del spec al deploy"], ["Management", "stakeholders, equipos y plazos"], ["Marketing", "brand, CRM y performance"]],
  "brands.label": "Marcas y equipos en mi trabajo",

  "num.lede": "Los números que sostienen este portafolio, con fuente y alcance declarados en cada caso.",
  "num": [
    ["762", "", "", "gimnasios en el despliegue nacional de la activación", "Smart Fit × Juegos Olímpicos de París 2024"],
    ["60", "−", "", "puntos porcentuales de detracción: del 80% a menos del 20%", "Buzzmonitor · Elife"],
    ["90", "~", "%", "de sentimiento positivo al final del período", "Buzzmonitor · Elife"],
    ["2", "", "×", "productividad: de 60 a 120 interacciones por analista al día", "Operación de CRM · Elife"],
    ["0", "R$ ", "", "de inversión incremental en medios", "Activación con las TVs ya instaladas"],
    ["213", "+", "%", "de alcance en una de las cuentas, de julio a septiembre de 2026", "Meta Business Suite · Camila"],
    ["698", "+", "%", "de interacciones en la misma cuenta y período", "Meta Business Suite · Camila"],
    ["1024", "", "", "combinaciones en la calibración del motor de recomendación", "Quiz de Cápsulas · prototipo propio"],
  ],
  "num.note": "Las aproximaciones aparecen con “~”. Los datos simulados aparecen marcados como simulados.",

  "about.p1": "Soy profesional de Comunicación, MarTech y Publicidad. Integro <b>brand strategy, datos y productos con IA generativa</b> para convertir datos en decisiones de negocio.",
  "about.p2": "Conduje, del diagnóstico a la aprobación de líderes sénior, el <b>despliegue nacional de una iniciativa de customer experience en 762 gimnasios Smart Fit</b>, sin inversión incremental. Hoy soy responsable del ciclo end-to-end de <b>3 cuentas simultáneas</b> y construyo agentes y MVPs con Claude Code, Python y LLMs vía API.",
  "about.p3": "Brand strategist y AI product builder en el día a día. <b>Próximo paso: management</b>, liderando equipos y decisiones de negocio con datos y producto.",
  "about.quote": "Pienso el negocio, lo demuestro con datos y construyo el producto que hace que la decisión suceda.",
  "about.langs.h": "Idiomas",
  "about.langs": [["Portugués", "Nativo"], ["Inglés", "C2 · EF English Test 100%"], ["Español", "B1"], ["Francés", "A1"], ["Italiano", "A1"]],
  "about.tools": "Stack del día a día",
  "about.folders": ["linkedin", "cases", "projects", "contact"],
  "about.menu": ["Diagnosticar", "Decidir", "Construir", "Medir"],
  "about.beta": "versión beta",
  "toc.desc": ["dónde trabajé", "problema, acción y número", "productos con IA", "principios en la práctica", "lo que opero", "formación y certificados"],

  "exp.lede": "Tres operaciones reales. En cada una: alcance, lo que hice, el principal desafío y el resultado.",
  "exp.now": "actual",
  "exp.metrics": [["+213%", "de alcance en una de las cuentas, de julio a septiembre de 2026"], ["762", "gimnasios en el despliegue nacional, con caída de 60 puntos porcentuales en la detracción"], ["100%", "de las entregas dentro del SLA en la campaña de internacionalización de emergencia"]],

  "cases.lede": "Los casos que mejor muestran cómo pienso: situación, lo que hice y el resultado, con la fuente de cada número.",
  "cases.open": "Abrir caso", "cases.close": "Cerrar",
  "cases.cards": [
    ["case-sf", "Smart Fit × Juegos Olímpicos de París 2024", "Customer experience y gestión de crisis a escala nacional.", "−60 puntos porcentuales de detracción", "sky"],
    ["case-mc", "McDonald's × Sabrina Carpenter × GRAMMYs", "Trendjacking con brand safety, en una cuenta fuera del alcance de mi equipo.", "100% aprobado en el primer envío", "pink"],
    ["case-feed", "Feed estandarizado, alcance triplicado", "Brand strategy, contenido y analytics en una de las cuentas de Camila.", "+213% de alcance", "lime"],
    ["case-prisma", "Premio Prisma", "Gestión de stakeholders: 10 jurados y ponentes.", "10 invitados", "lilac"],
  ],

  "pr.lede2": "Agentes, MVPs y prototipos que especifiqué, construí y puse en producción.",

  "how.lede": "Seis principios que guían mi forma de trabajar, cada uno con una prueba concreta.",
  "how6": ["Equipo antes que crédito", "El resultado del equipo es del equipo. Autoría, solo de lo que hice.", "En Galáxia, lideré la operación de un equipo de 30 personas junto a las estudiantes orientadoras. En la Agência Farol, cofundé una agencia estudiantil con 8 integrantes y 9 clientes."],

  "sk.lede": "Herramientas y métodos que uso en el día a día, cada uno con un ejemplo en los casos y proyectos.",
  "sk.groups.t": ["Strategy & Marketing", "AI & Product", "Data & Tech", "Management & Business"],
  "lead.lede": "Construido en paralelo a la universidad y al trabajo, siempre con alcance claro y crédito al equipo.",
  "lead.farol": "Agencia estudiantil: estructuré el posicionamiento, el modelo operativo y el proceso de entrega desde su fundación.",

  "edu.tcc.h": "Tesis · 10/10 con distinción",
  "edu.tcc.p": "Plan de Comunicación: Barraca do Lôro. Plan estratégico de comunicación y marketing para posicionar el beach club, fundado en 1995, como primera opción de los turistas en Salvador. La <b>primera distinción otorgada a una tesis del programa desde 2022</b>.",
  "edu.tcc.adv": "Orientación: Prof. Dr. Leonardo Assunção Bião Almeida",

  "ct.lede": "Respondo rápido en portugués, inglés o español.",
  "ct.built": "Hecho a mano en HTML, CSS y JavaScript, sin bibliotecas.",
}

UNUSED = ['about.tools', 'c4.auth', 'c4.base', 'c4.ch', 'c4.chal', 'c4.fronts', 'c4.grade', 'c4.kicker', 'c4.org', 'c4.per', 'c4.res', 'c4.role',
          'c4.secs', 'c4.sit', 'c4.tab', 'c4.title', 'c4.tools', 'ch.below', 'ct.eyebrow', 'ct.title', 'ct.write', 'edu.eyebrow', 'edu.tcc',
          'edu.tcclink', 'edu.title', 'hero.trust', 'hero.trustv', 'how.flip', 'lab.adv', 'lab.case', 'lab.inst', 'lab.less', 'lab.more',
          'lab.seg', 'lab.tools', 'pr.lede2', 'sk.langs']

from content_v3 import apply as apply_v3

def build(O, NEW, lang):
    d = {k: copy.deepcopy(O[k]) for k in REUSE}
    d.update(copy.deepcopy(COMMON)); d.update(copy.deepcopy(NEW))
    # princípio 6 sem TCC
    d["how"][5] = d.pop("how6")
    # liderança: Farol sem menção ao TCC
    d["lead"][0][2] = d.pop("lead.farol")
    # skills com títulos em inglês
    for i, t in enumerate(d.pop("sk.groups.t")): d["sk.groups"][i][0] = t
    # chaves que o novo layout não usa (o TCC fica só em Education)
    for k in UNUSED: d.pop(k, None)
    return apply_v3(d, lang)

PT = build(OP, PT_NEW, "pt")
EN = build(OE, EN_NEW, "en")
ES = build(OS, ES_NEW, "es")

from content_it import build_it
from content_fr import build_fr
IT = build_it(EN)
FR = build_fr(EN)

from content_v5 import apply_v5
PT = apply_v5(PT, "pt"); EN = apply_v5(EN, "en"); ES = apply_v5(ES, "es"); IT = apply_v5(IT, "it"); FR = apply_v5(FR, "fr")

from content_v6 import apply_v6
PT = apply_v6(PT, "pt"); EN = apply_v6(EN, "en"); ES = apply_v6(ES, "es"); IT = apply_v6(IT, "it"); FR = apply_v6(FR, "fr")
