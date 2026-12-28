// @ts-check
/** Nomes que uma pessoa lê, em português, inglês e espanhol. */

/** @typedef {'pt'|'en'|'es'} Idioma */
/** @typedef {[string, string, string]} Nome */

/** Índice do idioma no trio [português, inglês, espanhol]. @type {Record<Idioma, 0|1|2>} */
export const INDICE = { pt: 0, en: 1, es: 2 };

/** @param {Nome | [string, string] | string[]} par @param {Idioma} i */
export const nome = (par, i) => par[INDICE[i] ?? 0] ?? par[0];

/** @type {Record<string, Nome>} categoria da base: [português, inglês, espanhol] */
export const CATEGORIAS = {
  cama_mesa_banho: ['cama, mesa e banho', 'bed, bath and table', 'cama, mesa y baño'], beleza_saude: ['beleza e saúde', 'health and beauty', 'belleza y salud'],
  esporte_lazer: ['esporte e lazer', 'sports and leisure', 'deporte y ocio'], informatica_acessorios: ['acessórios de informática', 'computer accessories', 'accesorios de informática'],
  moveis_decoracao: ['móveis e decoração', 'furniture and decor', 'muebles y decoración'], utilidades_domesticas: ['utilidades domésticas', 'housewares', 'artículos para el hogar'],
  relogios_presentes: ['relógios e presentes', 'watches and gifts', 'relojes y regalos'], telefonia: ['telefonia', 'telephony', 'telefonía'], automotivo: ['automotivo', 'automotive', 'automotor'],
  brinquedos: ['brinquedos', 'toys', 'juguetes'], cool_stuff: ['novidades', 'cool stuff', 'novedades'], ferramentas_jardim: ['ferramentas e jardim', 'garden tools', 'herramientas y jardín'],
  perfumaria: ['perfumaria', 'perfumery', 'perfumería'], bebes: ['bebês', 'baby', 'bebés'], eletronicos: ['eletrônicos', 'electronics', 'electrónica'], papelaria: ['papelaria', 'stationery', 'papelería'],
  sem_categoria: ['sem categoria', 'no category', 'sin categoría'], fashion_bolsas_e_acessorios: ['bolsas e acessórios', 'bags and accessories', 'bolsos y accesorios'], pet_shop: ['pet shop', 'pet shop', 'tienda de mascotas'],
  moveis_escritorio: ['móveis de escritório', 'office furniture', 'muebles de oficina'], consoles_games: ['consoles e games', 'consoles and games', 'consolas y juegos'], malas_acessorios: ['malas e acessórios', 'luggage', 'maletas y accesorios'],
  eletrodomesticos: ['eletrodomésticos', 'home appliances', 'electrodomésticos'], construcao_ferramentas_construcao: ['ferramentas de construção', 'construction tools', 'herramientas de construcción'],
  eletroportateis: ['eletroportáteis', 'small appliances', 'pequeños electrodomésticos'], instrumentos_musicais: ['instrumentos musicais', 'musical instruments', 'instrumentos musicales'],
  livros_interesse_geral: ['livros de interesse geral', 'general interest books', 'libros de interés general'], casa_construcao: ['casa e construção', 'home construction', 'casa y construcción'],
  alimentos: ['alimentos', 'food', 'alimentos'], moveis_sala: ['móveis de sala', 'living room furniture', 'muebles de sala'], casa_conforto: ['casa e conforto', 'home comfort', 'casa y confort'], audio: ['áudio', 'audio', 'audio'],
  bebidas: ['bebidas', 'drinks', 'bebidas'], market_place: ['marketplace', 'marketplace', 'marketplace'], livros_tecnicos: ['livros técnicos', 'technical books', 'libros técnicos'], climatizacao: ['climatização', 'air conditioning', 'climatización'],
  moveis_cozinha_area_de_servico_jantar_e_jardim: ['móveis de cozinha e jardim', 'kitchen and garden furniture', 'muebles de cocina y jardín'], fashion_calcados: ['calçados', 'shoes', 'calzado'],
  eletrodomesticos_2: ['eletrodomésticos (2)', 'home appliances (2)', 'electrodomésticos (2)'], industria_comercio_e_negocios: ['indústria e negócios', 'industry and business', 'industria y negocios'],
  construcao_ferramentas_iluminacao: ['iluminação', 'lighting tools', 'iluminación'], alimentos_bebidas: ['alimentos e bebidas', 'food and drinks', 'alimentos y bebidas'], telefonia_fixa: ['telefonia fixa', 'landline phones', 'telefonía fija'],
  artes: ['artes', 'art', 'artes'], construcao_ferramentas_jardim: ['ferramentas de jardim', 'garden construction tools', 'herramientas de jardín'], agro_industria_e_comercio: ['agro e indústria', 'agro and industry', 'agro e industria'],
  pcs: ['computadores', 'computers', 'ordenadores'], construcao_ferramentas_seguranca: ['ferramentas de segurança', 'safety tools', 'herramientas de seguridad'], sinalizacao_e_seguranca: ['sinalização e segurança', 'signs and safety', 'señalización y seguridad'],
  artigos_de_natal: ['artigos de Natal', 'Christmas items', 'artículos de Navidad'], fashion_underwear_e_moda_praia: ['moda praia e íntima', 'underwear and beachwear', 'moda íntima y de playa'],
  fashion_roupa_masculina: ['roupa masculina', "men's clothing", 'ropa de hombre'], construcao_ferramentas_ferramentas: ['ferramentas', 'tools', 'herramientas'], moveis_quarto: ['móveis de quarto', 'bedroom furniture', 'muebles de dormitorio'],
  tablets_impressao_imagem: ['tablets e impressão', 'tablets and printing', 'tablets e impresión'], portateis_casa_forno_e_cafe: ['portáteis de cozinha', 'ovens and coffee makers', 'hornos y cafeteras'], cine_foto: ['cine e foto', 'film and photo', 'cine y foto'],
  dvds_blu_ray: ['DVDs e Blu-ray', 'DVDs and Blu-ray', 'DVD y Blu-ray'], livros_importados: ['livros importados', 'imported books', 'libros importados'], artigos_de_festas: ['artigos de festa', 'party supplies', 'artículos de fiesta'],
  fashion_roupa_feminina: ['roupa feminina', "women's clothing", 'ropa de mujer'], moveis_colchao_e_estofado: ['colchões e estofados', 'mattresses and upholstery', 'colchones y tapizados'], musica: ['música', 'music', 'música'], flores: ['flores', 'flowers', 'flores'],
  fraldas_higiene: ['fraldas e higiene', 'diapers and hygiene', 'pañales e higiene'], fashion_esporte: ['moda esportiva', 'sportswear', 'ropa deportiva'], artes_e_artesanato: ['artesanato', 'arts and crafts', 'artesanía'],
  casa_conforto_2: ['casa e conforto (2)', 'home comfort (2)', 'casa y confort (2)'], portateis_cozinha_e_preparadores_de_alimentos: ['preparadores de alimentos', 'food processors', 'procesadores de alimentos'], la_cuisine: ['cozinha', 'la cuisine', 'cocina'],
  cds_dvds_musicais: ['CDs e DVDs musicais', 'music CDs and DVDs', 'CD y DVD musicales'], fashion_roupa_infanto_juvenil: ['roupa infantojuvenil', "children's clothing", 'ropa infantil'], pc_gamer: ['PC gamer', 'gaming PCs', 'PC gamer'],
  seguros_e_servicos: ['seguros e serviços', 'insurance and services', 'seguros y servicios'],
};
/** @type {Record<string, Nome>} */
export const PAGAMENTOS = {
  credit_card: ['cartão de crédito', 'credit card', 'tarjeta de crédito'], boleto: ['boleto', 'boleto (bank slip)', 'boleto (pago bancario)'], voucher: ['voucher', 'voucher', 'vale'],
  debit_card: ['cartão de débito', 'debit card', 'tarjeta de débito'], not_defined: ['pagamento não definido', 'undefined payment', 'pago no definido'], sem_pagamento: ['sem pagamento', 'no payment', 'sin pago'],
};
/** @type {Record<string, Nome>} */
export const FATORES = {
  preparo: ['tempo até a loja postar', 'time for the store to ship', 'tiempo hasta que la tienda envía'], transito: ['tempo de transporte', 'transport time', 'tiempo de transporte'], promessa: ['prazo prometido', 'promised delivery time', 'plazo prometido'],
  entrega: ['situação da entrega', 'delivery status', 'situación de la entrega'], experiencia: ['nota na mesma situação de entrega', 'score at the same delivery status', 'nota en la misma situación de entrega'],
  lentidao: ['demora no mesmo meio de pagamento', 'delay within the same payment method', 'demora en el mismo medio de pago'], meio: ['troca de meio de pagamento', 'shift between payment methods', 'cambio de medio de pago'],
  pedidos: ['número de pedidos', 'number of orders', 'número de pedidos'], ticket: ['valor médio do pedido', 'average order value', 'valor medio del pedido'], lojas: ['lojas com venda', 'stores with sales', 'tiendas con venta'], venda_por_loja: ['pedidos por loja', 'orders per store', 'pedidos por tienda'],
};
/** @type {Record<string, Nome>} */
export const EVENTOS = {
  black_friday: ['Black Friday', 'Black Friday', 'Black Friday'], natal: ['Natal', 'Christmas', 'Navidad'], dia_das_maes: ['Dia das Mães', "Mother's Day", 'Día de la Madre'], dia_dos_pais: ['Dia dos Pais', "Father's Day", 'Día del Padre'],
  dia_dos_namorados: ['Dia dos Namorados', "Brazilian Valentine's Day", 'Día de los Enamorados'], dia_das_criancas: ['Dia das Crianças', "Children's Day", 'Día del Niño'], confraternizacao: ['Ano Novo', 'New Year', 'Año Nuevo'],
  carnaval: ['Carnaval', 'Carnival', 'Carnaval'], cinzas: ['Quarta-feira de Cinzas', 'Ash Wednesday', 'Miércoles de Ceniza'], sexta_santa: ['Sexta-feira Santa', 'Good Friday', 'Viernes Santo'], tiradentes: ['Tiradentes', 'Tiradentes Day', 'Tiradentes'],
  trabalho: ['Dia do Trabalho', 'Labor Day', 'Día del Trabajo'], corpus_christi: ['Corpus Christi', 'Corpus Christi', 'Corpus Christi'], independencia: ['Independência', 'Independence Day', 'Independencia'], aparecida: ['Nossa Senhora Aparecida', 'Our Lady of Aparecida', 'Nuestra Señora Aparecida'],
  finados: ['Finados', "All Souls' Day", 'Día de los Difuntos'], republica: ['Proclamação da República', 'Republic Day', 'Proclamación de la República'],
};
/** @type {Record<string, Nome>} */
export const AREAS = {
  checkout: ['Produto e checkout', 'Product and checkout', 'Producto y checkout'], logistica: ['Logística', 'Logistics', 'Logística'], lojas: ['Operação de lojas', 'Seller operations', 'Operación de tiendas'], pagamentos: ['Pagamentos', 'Payments', 'Pagos'],
  dados: ['Dados', 'Data', 'Datos'], catalogo: ['Catálogo e qualidade', 'Catalog and quality', 'Catálogo y calidad'], atendimento: ['Atendimento', 'Customer service', 'Atención'], comercial: ['Comercial', 'Commercial', 'Comercial'],
  precos: ['Preços', 'Pricing', 'Precios'], planejamento: ['Planejamento', 'Planning', 'Planificación'],
};
/** @type {Record<string, Nome>} */
export const METRICAS_NOMES = {
  pedidos: ['Pedidos', 'Orders', 'Pedidos'], receita: ['Receita', 'Revenue', 'Ingresos'], aprovacao: ['Pagamento aprovado depois de 24 horas', 'Payments approved after 24 hours', 'Pago aprobado después de 24 horas'],
  tempo: ['Tempo até a entrega', 'Time to delivery', 'Tiempo hasta la entrega'], atraso: ['Entrega fora do prazo', 'Late deliveries', 'Entrega fuera de plazo'], detracao: ['Notas 1 e 2', '1 and 2 star reviews', 'Notas 1 y 2'],
};
