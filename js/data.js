/* ==========================================================================
   js/data.js — Datos base del Recetario, Ingredientes Argentinos,
   Temas Festivos, La Manada y Tipos de Recipientes
   ========================================================================== */

(function (global) {
  'use strict';

  const THEMES = {
    navidad: {
      id: 'navidad',
      label: 'Navidad',
      emoji: '🎄',
      title: 'Cócteles Navideños',
      subtitle: 'RECETARIO DE TRAGOS',
      tagline: 'Preparados en jarra, para compartir',
      footerGreeting: '¡Felices fiestas!',
      coverImg: 'assets/pdf/cover-papanoel.png',
      petOutfitDesc: 'Gorritos navideños'
    },
    anonuevo: {
      id: 'anonuevo',
      label: 'Año Nuevo',
      emoji: '✨',
      title: 'Brindis de Año Nuevo',
      subtitle: 'CARTA DE CELEBRACIÓN',
      tagline: 'De blanco y con estrellitas, ¡chin chin!',
      footerGreeting: '¡Feliz Año Nuevo!',
      coverImg: 'assets/cover-anonuevo.svg',
      petOutfitDesc: 'De blanco y estrellitas'
    },
    cumple: {
      id: 'cumple',
      label: 'Cumpleaños',
      emoji: '🎉',
      title: 'Tragos de Cumple',
      subtitle: 'BARRA DE FESTEJO',
      tagline: 'Con bonetes, música y buena compañía',
      footerGreeting: '¡Feliz cumple!',
      coverImg: 'assets/cover-cumple.svg',
      petOutfitDesc: 'Con bonetes festivos'
    },
    asado: {
      id: 'asado',
      label: 'Asado',
      emoji: '🔥',
      title: 'Barra de Asado',
      subtitle: 'PARRILLA Y TRAGOS CRIOLLOS',
      tagline: 'Fernet bien frío, choripán y sobremesa',
      footerGreeting: '¡Aplauso para el asador!',
      coverImg: 'assets/cover-asado.svg',
      petOutfitDesc: 'Boina, fernet y choripán'
    },
    juntada: {
      id: 'juntada',
      label: 'Juntada',
      emoji: '🍹',
      title: 'Juntada de Tragos',
      subtitle: 'RECETARIO DE AMIGOS',
      tagline: 'Hielo, jarra grande y a disfrutar',
      footerGreeting: '¡Salud, manada!',
      coverImg: 'assets/cover-juntada.svg',
      petOutfitDesc: 'Anteojos y vasito'
    }
  };

  const MANADA_PETS = [
    { id: 'terma', name: 'Terma', vibe: 'Gatito gris curioso' },
    { id: 'preta', name: 'Preta', vibe: 'Gatita negra elegante' },
    { id: 'siron', name: 'Sirón', vibe: 'Gatito naranja simpático' },
    { id: 'koda', name: 'Koda', vibe: 'Perrito fiestero' },
    { id: 'homero', name: 'Homero', vibe: 'Perrito tranquilo ZzZ' },
    { id: 'tortugas', name: 'Las Tortugas', vibe: 'Dúo inseparable' }
  ];

  /* Tipos de recipientes para el Paso a Paso */
  const VESSELS = [
    { id: 'vaso_corto', name: 'Vaso corto / Whisky', capacity: '250 ml', factor: 1, isPitcher: false, icon: '🥃', note: 'Ideal para tragos directos con mucho hielo' },
    { id: 'vaso_largo', name: 'Vaso trago largo', capacity: '330 ml', factor: 1.15, isPitcher: false, icon: '🥛', note: 'El clásico para gaseosa, tónica o fernet' },
    { id: 'copon', name: 'Copón / Copa Gin', capacity: '450 ml', factor: 1.25, isPitcher: false, icon: '🍸', note: 'Mucho hielo y aroma a cítricos' },
    { id: 'copa_vino', name: 'Copa de Vino / Spritz', capacity: '300 ml', factor: 1, isPitcher: false, icon: '🍷', note: 'Perfecta para Spritz y Tinto de Verano' },
    { id: 'copa_flauta', name: 'Copa Flauta', capacity: '180 ml', factor: 0.9, isPitcher: false, icon: '🥂', note: 'Para Mimosa, Bellini y espumantes' },
    { id: 'jarra_1l', name: 'Jarra de 1 Litro', capacity: '1 L (~4 vasos)', factor: 4, isPitcher: true, icon: '🫗', note: 'Rinde 4 vasos bien servidos' },
    { id: 'jarra_6', name: 'Jarra x6 (del Recetario)', capacity: '1.5 L (6 vasos)', factor: 6, isPitcher: true, icon: '🏺', note: 'La medida exacta de la carta navideña' },
    { id: 'jarra_2l', name: 'Jarra de 2 Litros', capacity: '2 L (~8 vasos)', factor: 8, isPitcher: true, icon: '🫖', note: 'Rinde 8 vasos para toda la mesa' }
  ];

  /* Catálogo base de botellas e ingredientes fáciles de conseguir en Argentina */
  const DEFAULT_INGREDIENTS = [
    // ALCOHOLES
    { id: 'gin', name: 'Gin', category: 'alcohol', unit: 'ml', bottleSize: 750, packLabel: 'botella 750 ml', icon: 'bottle_clear' },
    { id: 'ron', name: 'Ron blanco / dorado', category: 'alcohol', unit: 'ml', bottleSize: 750, packLabel: 'botella 750 ml', icon: 'bottle_clear' },
    { id: 'vodka', name: 'Vodka', category: 'alcohol', unit: 'ml', bottleSize: 750, packLabel: 'botella 750 ml', icon: 'bottle_clear' },
    { id: 'cachaca', name: 'Cachaça', category: 'alcohol', unit: 'ml', bottleSize: 750, packLabel: 'botella 750 ml', icon: 'bottle_clear' },
    { id: 'aperol', name: 'Aperol', category: 'alcohol', unit: 'ml', bottleSize: 750, packLabel: 'botella 750 ml', icon: 'bottle_red' },
    { id: 'campari', name: 'Campari', category: 'alcohol', unit: 'ml', bottleSize: 750, packLabel: 'botella 750 ml', icon: 'bottle_red' },
    { id: 'cynar', name: 'Cynar', category: 'alcohol', unit: 'ml', bottleSize: 750, packLabel: 'botella 750 ml', icon: 'bottle_dark' },
    { id: 'espumante', name: 'Espumante / Champagne', category: 'alcohol', unit: 'ml', bottleSize: 750, packLabel: 'botella 750 ml', icon: 'bottle_sparkling' },
    { id: 'vino_tinto', name: 'Vino tinto joven', category: 'alcohol', unit: 'ml', bottleSize: 750, packLabel: 'botella 750 ml', icon: 'bottle_dark' },
    { id: 'vino_blanco', name: 'Vino blanco dulce/seco', category: 'alcohol', unit: 'ml', bottleSize: 750, packLabel: 'botella 750 ml', icon: 'bottle_amber' },
    { id: 'fernet', name: 'Fernet', category: 'alcohol', unit: 'ml', bottleSize: 750, packLabel: 'botella 750 ml', icon: 'bottle_dark' },
    { id: 'gancia', name: 'Gancia Americano', category: 'alcohol', unit: 'ml', bottleSize: 950, packLabel: 'botella 950 ml', icon: 'bottle_amber' },
    { id: 'vermut', name: 'Vermut Rosso (Cinzano/Carpano)', category: 'alcohol', unit: 'ml', bottleSize: 950, packLabel: 'botella 950 ml', icon: 'bottle_red' },
    { id: 'tequila', name: 'Tequila', category: 'alcohol', unit: 'ml', bottleSize: 750, packLabel: 'botella 750 ml', icon: 'bottle_amber' },

    // GASEOSAS, JUGOS Y MIXERS
    { id: 'tonica', name: 'Agua tónica', category: 'mixer', unit: 'ml', bottleSize: 1500, packLabel: 'botella 1.5 L', icon: 'soda_bottle' },
    { id: 'soda', name: 'Soda / Agua con gas', category: 'mixer', unit: 'ml', bottleSize: 1500, packLabel: 'sifón / bot. 1.5 L', icon: 'soda_bottle' },
    { id: 'cola', name: 'Coca Cola', category: 'mixer', unit: 'ml', bottleSize: 2250, packLabel: 'botella 2.25 L', icon: 'cola_bottle' },
    { id: 'lima_limon', name: 'Gaseosa lima-limón (Sprite)', category: 'mixer', unit: 'ml', bottleSize: 1500, packLabel: 'botella 1.5 L', icon: 'soda_bottle' },
    { id: 'pomelo', name: 'Gaseosa de pomelo', category: 'mixer', unit: 'ml', bottleSize: 1500, packLabel: 'botella 1.5 L', icon: 'soda_bottle' },
    { id: 'ginger_ale', name: 'Ginger Ale', category: 'mixer', unit: 'ml', bottleSize: 1500, packLabel: 'botella 1.5 L', icon: 'soda_bottle' },
    { id: 'jugo_naranja', name: 'Jugo de naranja', category: 'mixer', unit: 'ml', bottleSize: 1000, packLabel: 'caja / 1 L', icon: 'juice_box' },
    { id: 'pure_durazno', name: 'Puré / Jugo espeso de durazno', category: 'mixer', unit: 'ml', bottleSize: 500, packLabel: 'botella / lata 500 ml', icon: 'juice_box' },
    { id: 'almibar', name: 'Almíbar simple (agua y azúcar)', category: 'mixer', unit: 'ml', bottleSize: 500, packLabel: 'frasco 500 ml', icon: 'sweet' },
    { id: 'granadina', name: 'Granadina', category: 'mixer', unit: 'ml', bottleSize: 750, packLabel: 'botella 750 ml', icon: 'bottle_red' },

    // FRUTAS, HIELO Y EXTRAS
    { id: 'hielo', name: 'Hielo (bolsa)', category: 'extra', unit: 'porc', bottleSize: 12, packLabel: 'bolsa 3 kg (~12 vasos)', icon: 'ice' },
    { id: 'limon', name: 'Limones', category: 'extra', unit: 'u', bottleSize: 4, packLabel: 'malla x4 limones', icon: 'citrus' },
    { id: 'lima', name: 'Limas', category: 'extra', unit: 'u', bottleSize: 4, packLabel: 'bandeja x4 limas', icon: 'citrus' },
    { id: 'naranja', name: 'Naranjas', category: 'extra', unit: 'u', bottleSize: 4, packLabel: 'bolsa x4 naranjas', icon: 'citrus' },
    { id: 'menta', name: 'Menta fresca', category: 'extra', unit: 'hojas', bottleSize: 40, packLabel: 'atado de menta', icon: 'herbs' },
    { id: 'azucar', name: 'Azúcar', category: 'extra', unit: 'cditas', bottleSize: 40, packLabel: 'paquete 500 g', icon: 'sweet' },
    { id: 'helado_limon', name: 'Helado de limón (al agua)', category: 'extra', unit: 'g', bottleSize: 500, packLabel: 'pote ½ kg (500 g)', icon: 'ice_cream' },
    { id: 'fruta_estacion', name: 'Fruta de estación (durazno/frutilla/manzana)', category: 'extra', unit: 'porc', bottleSize: 8, packLabel: 'mix 1 kg de fruta', icon: 'citrus' }
  ];

  /* 25 Recetas: todas las del PDF + clásicos argentinos */
  const DEFAULT_RECIPES = [
    // [ GIN ]
    {
      id: 'gin_tonic',
      name: 'Gin Tonic Clásico',
      category: 'GIN',
      fromPdf: true,
      art: 'gin_tonic',
      note: 'Hielo y fruta primero, después el gin. Sumá la tónica al final y revolvé suave.',
      ingredients: [
        { id: 'gin', amount: 50, unit: 'ml' },
        { id: 'tonica', amount: 150, unit: 'ml' },
        { id: 'limon', amount: 0.25, unit: 'u', display: '2 rodajas de limón/naranja' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'mucho hielo' }
      ],
      stepsGlass: [
        'Llená el vaso o copón hasta arriba con cubos grandes de hielo para enfriarlo bien.',
        'Sumá las rodajas de limón, naranja o pepino (y una ramita de romero si tenés).',
        'Serví los {gin} de gin sobre el hielo.',
        'Completá despacito con {tonica} de agua tónica bien fría para cuidar las burbujas y revolvé una sola vez suavemente.'
      ],
      stepsPitcher: [
        'Colocá abundante hielo en el fondo de la jarra junto con las rodajas de cítricos y romero.',
        'Agregá los {gin} de gin y girá suavemente la jarra para perfumar el hielo.',
        'Justo antes de llevar a la mesa, verté los {tonica} de agua tónica bien fría por el borde interno para no perder el gas.',
        'Mezclá una sola vez con cuchara larga de abajo hacia arriba y serví.'
      ]
    },
    {
      id: 'tom_collins',
      name: 'Tom Collins',
      category: 'GIN',
      fromPdf: true,
      art: 'tom_collins',
      note: 'Mezclá gin, limón y almíbar. Agregá hielo y completá con soda.',
      ingredients: [
        { id: 'gin', amount: 60, unit: 'ml' },
        { id: 'limon', amount: 0.5, unit: 'u', display: '30 ml jugo de limón' },
        { id: 'almibar', amount: 15, unit: 'ml' },
        { id: 'soda', amount: 100, unit: 'ml' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'En el vaso mezclá los {gin} de gin, el jugo recién exprimido de limón ({limon}) y los {almibar} de almíbar.',
        'Revolvé bien para integrar lo ácido y lo dulce.',
        'Agregá bastante hielo y completá con {soda} de soda bien fría.',
        'Decorá con una rodaja de limón (y cereza si tenés).'
      ],
      stepsPitcher: [
        'En la jarra mezclá primero los {gin} de gin, el jugo de limón ({limon}) y los {almibar} de almíbar.',
        'Revolvé bien y sumá abundante hielo.',
        'Completá con {soda} de soda bien fría justo antes de servir y decorá con rodajas de limón.'
      ]
    },

    // [ RON ]
    {
      id: 'mojito',
      name: 'Mojito',
      category: 'RON',
      fromPdf: true,
      art: 'mojito',
      note: 'Aplastá apenas la menta con el azúcar y el limón. Sumá ron, hielo y soda.',
      ingredients: [
        { id: 'ron', amount: 60, unit: 'ml' },
        { id: 'lima', amount: 0.5, unit: 'u', display: '25 ml jugo de lima/limón' },
        { id: 'menta', amount: 12, unit: 'hojas' },
        { id: 'azucar', amount: 2, unit: 'cditas', display: '2 cdas. azúcar fina' },
        { id: 'soda', amount: 60, unit: 'ml' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Poné las hojas de menta ({menta}), el azúcar ({azucar}) y el jugo de lima ({lima}) en el fondo del vaso.',
        'Aplastá apenas con una cuchara o mortero sin romper demasiado las hojas (así no se pone amargo).',
        'Llená el vaso con hielo (si es picado, mejor) y sumá los {ron} de ron.',
        'Completá con {soda} de soda y revolvé desde el fondo hacia arriba.'
      ],
      stepsPitcher: [
        'En la jarra colocá las hojas de menta ({menta}), el azúcar ({azucar}) y el jugo de lima ({lima}).',
        'Presioná suavemente con cuchara de madera para liberar el aroma y disolver el azúcar.',
        'Agregá los {ron} de ron y llená la jarra con mucho hielo.',
        'Completá con {soda} de soda bien fría, revolvé suave y decorá con ramitas de menta fresca.'
      ]
    },
    {
      id: 'cuba_libre',
      name: 'Cuba Libre',
      category: 'RON',
      fromPdf: true,
      art: 'cuba_libre',
      note: 'Jarra con hielo y limón, el ron y al final la cola.',
      ingredients: [
        { id: 'ron', amount: 60, unit: 'ml' },
        { id: 'cola', amount: 100, unit: 'ml' },
        { id: 'limon', amount: 0.35, unit: 'u', display: '2 rodajas de limón' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Llená el vaso con hielo y exprimí ligeramente las rodajas de limón ({limon}) antes de dejarlas adentro.',
        'Verté los {ron} de ron sobre el hielo.',
        'Completá con {cola} de Coca Cola bien fría y revolvé suavemente.'
      ],
      stepsPitcher: [
        'Llená la jarra hasta la mitad con hielo y agregá las rodajas de limón ({limon}).',
        'Verté los {ron} de ron y revolvé unos segundos para enfriar.',
        'Sumá los {cola} de Coca Cola despacio por la pared de la jarra y serví enseguida.'
      ]
    },
    {
      id: 'daiquiri',
      name: 'Daiquiri',
      category: 'RON',
      fromPdf: true,
      art: 'daiquiri',
      note: 'Disolvé el azúcar en el limón, sumá el ron y batí con hielo. Serví colado.',
      ingredients: [
        { id: 'ron', amount: 60, unit: 'ml' },
        { id: 'limon', amount: 0.5, unit: 'u', display: '30 ml jugo de limón' },
        { id: 'azucar', amount: 2, unit: 'cditas' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'En una coctelera (o frasco limpio con tapa) disolvé el azúcar ({azucar}) en el jugo de limón ({limon}).',
        'Agregá los {ron} de ron y bastante hielo.',
        'Batí enérgicamente por 15 segundos hasta que esté helado.',
        'Serví colado en copa fría y decorá con una rodajita de lima o limón.'
      ],
      stepsPitcher: [
        'En la jarra disolvé bien el azúcar ({azucar}) con el jugo de limón recién exprimido ({limon}).',
        'Sumá los {ron} de ron y llená con mucho hielo (o licuá todo con hielo si preferís versión frozen).',
        'Revolvé enérgicamente hasta enfriar bien y serví en copas o vasos.'
      ]
    },

    // [ VODKA & CACHAÇA ]
    {
      id: 'vodka_soda',
      name: 'Vodka Soda',
      category: 'VODKA & CACHAÇA',
      fromPdf: true,
      art: 'vodka_soda',
      note: 'Hielo y limón, el vodka y completá con soda.',
      ingredients: [
        { id: 'vodka', amount: 40, unit: 'ml' },
        { id: 'soda', amount: 150, unit: 'ml' },
        { id: 'limon', amount: 0.35, unit: 'u', display: '2 rodajas de limón' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Colocá abundante hielo y las rodajas de limón ({limon}) en el vaso.',
        'Agregá los {vodka} de vodka.',
        'Completá con {soda} de soda bien fría y revolvé apenas.'
      ],
      stepsPitcher: [
        'Poné mucho hielo y rodajas de limón ({limon}) en la jarra.',
        'Agregá los {vodka} de vodka y luego los {soda} de soda fría.',
        'Mezclá suave para no perder burbujas y serví.'
      ]
    },
    {
      id: 'screwdriver',
      name: 'Screwdriver',
      category: 'VODKA & CACHAÇA',
      fromPdf: true,
      art: 'screwdriver',
      note: 'Mezclá en la jarra con hielo y decorá con naranja.',
      ingredients: [
        { id: 'vodka', amount: 45, unit: 'ml' },
        { id: 'jugo_naranja', amount: 150, unit: 'ml' },
        { id: 'naranja', amount: 0.25, unit: 'u', display: '1 cuña de naranja' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Llená el vaso con hielo.',
        'Verté los {vodka} de vodka y luego los {jugo_naranja} de jugo de naranja bien frío.',
        'Revolvé bien y decorá con una cuña de naranja ({naranja}).'
      ],
      stepsPitcher: [
        'Colocá hielo abundante en la jarra.',
        'Sumá los {vodka} de vodka y los {jugo_naranja} de jugo de naranja.',
        'Revolvé bien y agregá rodajas o cuñas de naranja ({naranja}) para decorar.'
      ]
    },
    {
      id: 'vodka_ginger',
      name: 'Vodka Ginger Ale',
      category: 'VODKA & CACHAÇA',
      fromPdf: true,
      art: 'vodka_ginger',
      note: 'Hielo, vodka y ginger ale. Exprimí el limón al final.',
      ingredients: [
        { id: 'vodka', amount: 45, unit: 'ml' },
        { id: 'ginger_ale', amount: 150, unit: 'ml' },
        { id: 'limon', amount: 0.25, unit: 'u', display: '1 cuña de limón' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Llená el vaso con hielo.',
        'Verté los {vodka} de vodka y completá con {ginger_ale} de ginger ale bien frío.',
        'Exprimí encima la cuña de limón ({limon}) y dejala caer al vaso.'
      ],
      stepsPitcher: [
        'Llená la jarra con bastante hielo.',
        'Sumá los {vodka} de vodka y los {ginger_ale} de ginger ale frío.',
        'Exprimí el limón ({limon}) al final, revolvé suavemente y serví.'
      ]
    },
    {
      id: 'caipirinha',
      name: 'Caipirinha',
      category: 'VODKA & CACHAÇA',
      fromPdf: true,
      art: 'caipirinha',
      note: 'Machacá la lima con el azúcar. Agregá hielo y cachaça, y revolvé bien.',
      ingredients: [
        { id: 'cachaca', amount: 60, unit: 'ml' },
        { id: 'lima', amount: 0.5, unit: 'u', display: '½ lima en trozos' },
        { id: 'azucar', amount: 2, unit: 'cditas' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'mucho hielo' }
      ],
      stepsGlass: [
        'Cortá la lima ({lima}) en trozos sacando la nervadura blanca central y ponela en un vaso corto.',
        'Agregá el azúcar ({azucar}) y machacá con un pisón para extraer el jugo sin destrozar la cáscara.',
        'Llená el vaso con mucho hielo y verté los {cachaca} de cachaça.',
        'Revolvé bien de abajo hacia arriba para integrar el azúcar.'
      ],
      stepsPitcher: [
        'Cortá las limas ({lima}) en cuartos sin el centro blanco y ponelas en la jarra con el azúcar ({azucar}).',
        'Machacá suavemente con un palo de mortero o cuchara firme para liberar el jugo.',
        'Llená la jarra con abundante hielo, sumá los {cachaca} de cachaça y revolvé muy bien.'
      ]
    },

    // [ APEROL ]
    {
      id: 'aperol_spritz',
      name: 'Aperol Spritz',
      category: 'APEROL',
      fromPdf: true,
      art: 'aperol_spritz',
      note: 'Mucho hielo, espumante, Aperol y un toque de soda.',
      ingredients: [
        { id: 'espumante', amount: 90, unit: 'ml' },
        { id: 'aperol', amount: 60, unit: 'ml' },
        { id: 'soda', amount: 30, unit: 'ml' },
        { id: 'naranja', amount: 0.25, unit: 'u', display: '1 rodaja de naranja' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'mucho hielo' }
      ],
      stepsGlass: [
        'Llená una copa grande con mucho hielo.',
        'Serví primero los {espumante} de espumante bien frío (regla 3-2-1 para que el Aperol no se hunda).',
        'Agregá los {aperol} de Aperol y terminá con el toque de {soda} de soda.',
        'Decorá con una rodaja de naranja ({naranja}) y revolvé suavemente una vez.'
      ],
      stepsPitcher: [
        'Colocá abundante hielo y rodajas de naranja ({naranja}) en la jarra.',
        'Verté los {espumante} de espumante bien frío, luego los {aperol} de Aperol y por último los {soda} de soda.',
        'Revolvé una sola vez muy suave para conservar todas las burbujas.'
      ]
    },
    {
      id: 'garibaldi',
      name: 'Garibaldi',
      category: 'APEROL',
      fromPdf: true,
      art: 'garibaldi',
      note: 'Aperol sobre hielo y completá con el jugo recién exprimido.',
      ingredients: [
        { id: 'aperol', amount: 50, unit: 'ml' },
        { id: 'jugo_naranja', amount: 130, unit: 'ml' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Llená un vaso corto con hielo.',
        'Verté los {aperol} de Aperol sobre el hielo.',
        'Completá con {jugo_naranja} de jugo de naranja bien frío (si lo batís un poquito antes hace espuma rica) y revolvé.'
      ],
      stepsPitcher: [
        'Llená la jarra con hielo.',
        'Sumá los {aperol} de Aperol y completá con {jugo_naranja} de jugo de naranja fresco.',
        'Revolvé bien y decorá con rodajas de naranja.'
      ]
    },
    {
      id: 'aperol_pomelo',
      name: 'Aperol Tonic con Pomelo',
      category: 'APEROL',
      fromPdf: true,
      art: 'aperol_pomelo',
      note: 'Hielo, Aperol y limón. La gaseosa bien fría va al final.',
      ingredients: [
        { id: 'aperol', amount: 45, unit: 'ml' },
        { id: 'pomelo', amount: 110, unit: 'ml' },
        { id: 'limon', amount: 0.25, unit: 'u', display: '15 ml jugo de limón (opcional)', optional: true },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Llená el vaso o copa con bastante hielo.',
        'Agregá los {aperol} de Aperol y un chorrito de jugo de limón ({limon}).',
        'Completá al final con {pomelo} de gaseosa de pomelo bien fría y mezclá suave.'
      ],
      stepsPitcher: [
        'Poné mucho hielo en la jarra junto con los {aperol} de Aperol y el jugo de limón ({limon}).',
        'Completá con {pomelo} de gaseosa de pomelo bien helada y revolvé despacio.'
      ]
    },

    // [ CAMPARI & CYNAR ]
    {
      id: 'campari_orange',
      name: 'Campari Orange',
      category: 'CAMPARI & CYNAR',
      fromPdf: true,
      art: 'campari',
      note: 'Campari sobre hielo, sumá el jugo y revolvé.',
      ingredients: [
        { id: 'campari', amount: 50, unit: 'ml' },
        { id: 'jugo_naranja', amount: 140, unit: 'ml' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Llená el vaso con hielo.',
        'Serví los {campari} de Campari y completá con {jugo_naranja} de jugo de naranja bien frío.',
        'Revolvé bien y decorá con una rodaja de naranja si querés.'
      ],
      stepsPitcher: [
        'Colocá abundante hielo en la jarra.',
        'Verté los {campari} de Campari y los {jugo_naranja} de jugo de naranja.',
        'Revolvé bien para integrar y serví en vasos con hielo.'
      ]
    },
    {
      id: 'cynar_julep',
      name: 'Cynar Julep',
      category: 'CAMPARI & CYNAR',
      fromPdf: true,
      art: 'cynar_julep',
      note: 'Golpeá la menta con el almíbar. Sumá Cynar, limón, hielo y pomelo.',
      ingredients: [
        { id: 'cynar', amount: 60, unit: 'ml' },
        { id: 'pomelo', amount: 110, unit: 'ml' },
        { id: 'limon', amount: 0.25, unit: 'u', display: '15 ml jugo de limón' },
        { id: 'almibar', amount: 15, unit: 'ml' },
        { id: 'menta', amount: 9, unit: 'hojas' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Poné las hojas de menta ({menta}) en el vaso con los {almibar} de almíbar y aplastá muy suave para perfumar.',
        'Agregá el jugo de limón ({limon}) y los {cynar} de Cynar.',
        'Llená de hielo y completá con {pomelo} de gaseosa de pomelo bien fría.',
        'Revolvé suave y decorá con una ramita de menta.'
      ],
      stepsPitcher: [
        'En la jarra poné la menta ({menta}) con los {almibar} de almíbar y presioná apenas con una cuchara.',
        'Agregá los {cynar} de Cynar, el jugo de limón ({limon}) y llená con mucho hielo.',
        'Completá con {pomelo} de gaseosa de pomelo bien fría y revolvé despacio.'
      ]
    },
    {
      id: 'campari_tonic',
      name: 'Campari Tonic',
      category: 'CAMPARI & CYNAR',
      fromPdf: true,
      art: 'campari_tonic',
      note: 'Hielo, el aperitivo y la tónica bien fría.',
      ingredients: [
        { id: 'campari', amount: 50, unit: 'ml' },
        { id: 'tonica', amount: 150, unit: 'ml' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Llená el vaso con hielo.',
        'Verté los {campari} de Campari.',
        'Completá despacio con {tonica} de agua tónica bien fría y revolvé suave.'
      ],
      stepsPitcher: [
        'Llená la jarra con hielo abundante.',
        'Agregá los {campari} de Campari y luego los {tonica} de agua tónica bien fría.',
        'Revolvé una sola vez suavemente y serví.'
      ]
    },
    {
      id: 'cynar_tonic',
      name: 'Cynar Tonic',
      category: 'CAMPARI & CYNAR',
      fromPdf: true,
      art: 'cynar_julep',
      note: 'Hielo, Cynar y la tónica bien fría (variante de la carta).',
      ingredients: [
        { id: 'cynar', amount: 50, unit: 'ml' },
        { id: 'tonica', amount: 150, unit: 'ml' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Llená el vaso con mucho hielo.',
        'Verté los {cynar} de Cynar.',
        'Completá con {tonica} de agua tónica bien fría y una rodajita de limón o pomelo.'
      ],
      stepsPitcher: [
        'Llená la jarra con hielo.',
        'Sumá los {cynar} de Cynar y luego los {tonica} de agua tónica bien fría.',
        'Mezclá suave para mantener las burbujas.'
      ]
    },

    // [ ESPUMANTE & VINO ]
    {
      id: 'mimosa',
      name: 'Mimosa',
      category: 'ESPUMANTE & VINO',
      fromPdf: true,
      art: 'mimosa',
      note: 'Todo bien frío: primero el espumante, después el jugo.',
      ingredients: [
        { id: 'espumante', amount: 75, unit: 'ml' },
        { id: 'jugo_naranja', amount: 75, unit: 'ml' }
      ],
      stepsGlass: [
        'Asegurate de que tanto el espumante como el jugo estén bien helados (no lleva hielo).',
        'Serví primero los {espumante} de espumante inclinando apenas la copa.',
        'Completá suavemente con {jugo_naranja} de jugo de naranja sin revolver fuerte.'
      ],
      stepsPitcher: [
        'Enfriá la jarra antes en la heladera (ideal sin hielo para no aguarlo).',
        'Verté los {espumante} de espumante bien frío y luego sumá los {jugo_naranja} de jugo de naranja helado.',
        'Serví enseguida en copas flauta.'
      ]
    },
    {
      id: 'bellini',
      name: 'Bellini',
      category: 'ESPUMANTE & VINO',
      fromPdf: true,
      art: 'bellini',
      note: 'Puré en el fondo y espumante de a poco, revolviendo suave.',
      ingredients: [
        { id: 'pure_durazno', amount: 50, unit: 'ml' },
        { id: 'espumante', amount: 100, unit: 'ml' },
        { id: 'almibar', amount: 5, unit: 'ml', display: '1 cdita. almíbar (opcional)', optional: true }
      ],
      stepsGlass: [
        'Poné los {pure_durazno} de puré de durazno bien frío en el fondo de la copa (y el almíbar si te gusta más dulce).',
        'Sumá de a poco los {espumante} de espumante seco bien helado para que no haga espuma de más.',
        'Revolvé muy despacito con cuchara larga para integrar.'
      ],
      stepsPitcher: [
        'Colocá los {pure_durazno} de puré de durazno frío en la base de la jarra.',
        'Agregá lentamente los {espumante} de espumante bien frío por el borde.',
        'Mezclá suave de abajo hacia arriba y serví al instante.'
      ]
    },
    {
      id: 'tinto_verano',
      name: 'Tinto de Verano',
      category: 'ESPUMANTE & VINO',
      fromPdf: true,
      art: 'tinto_verano',
      note: 'Hielo, vino y gaseosa en partes iguales.',
      ingredients: [
        { id: 'vino_tinto', amount: 100, unit: 'ml' },
        { id: 'lima_limon', amount: 100, unit: 'ml' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Llená una copa o vaso grande con hielo.',
        'Serví los {vino_tinto} de vino tinto joven (bien fresco).',
        'Completá con {lima_limon} de gaseosa lima-limón y una rodajita de limón.'
      ],
      stepsPitcher: [
        'Llená la jarra hasta la mitad con hielo (y rodajas de limón si tenés).',
        'Verté los {vino_tinto} de vino tinto y los {lima_limon} de gaseosa lima-limón en partes iguales.',
        'Revolvé suave y llevá a la mesa.'
      ]
    },
    {
      id: 'lemon_champ',
      name: 'Lemon Champ',
      category: 'ESPUMANTE & VINO',
      fromPdf: false,
      art: 'lemon_champ',
      note: 'Clásico fresco de brindis: espumante extra brut bien frío y helado de limón al agua.',
      ingredients: [
        { id: 'espumante', amount: 125, unit: 'ml' },
        { id: 'helado_limon', amount: 65, unit: 'g' },
        { id: 'hielo', amount: 0.5, unit: 'porc', display: 'hielo roto (opcional)', optional: true },
        { id: 'limon', amount: 0.15, unit: 'u', display: 'rodaja de limón o menta (opcional)', optional: true }
      ],
      stepsGlass: [
        'Colocá {helado_limon} de helado de limón (mejor al agua, más fresco y liviano) en una copa bien fría.',
        'Si querés efecto granizado, sumá un poquito de hielo roto ({hielo}).',
        'Verté de a poco los {espumante} de espumante bien frío (ideal extra brut o brut nature para que no empalague) porque hace espuma.',
        'Mezclá apenas con cuchara larga o dejalo cremoso y decorá con una rodajita de limón o menta.'
      ],
      stepsPitcher: [
        'En una jarra bien fría (o licuadora con pulso corto), colocá {helado_limon} de helado de limón al agua (entre 250 g y 500 g según qué tan cremoso lo prefieras).',
        'Opcional: agregá 1 a 2 tazas de hielo roto ({hielo}) si buscás efecto granizado.',
        'Sumá despacio los {espumante} de espumante bien helado (extra brut o brut nature) revolviendo suave para controlar la espuma.',
        'Serví enseguida en copas (rinde 4 a 6 copas) y decorá con rodajas de limón o hojitas de menta.'
      ]
    },

    // [ CLÁSICOS ARGENTINOS ]
    {
      id: 'fernet_coca',
      name: 'Fernet con Coca',
      category: 'CLÁSICOS ARGENTINOS',
      fromPdf: false,
      art: 'fernet',
      note: 'El rey de toda reunión argentina: hielo a tope, 30% fernet y 70% Coca despacio.',
      ingredients: [
        { id: 'fernet', amount: 60, unit: 'ml' },
        { id: 'cola', amount: 140, unit: 'ml' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo grande' }
      ],
      stepsGlass: [
        'Cargá el vaso grande con 3 o 4 cubos grandes de hielo.',
        'Serví los {fernet} de Fernet.',
        'Incliná el vaso a 45° y volcá despacio los {cola} de Coca Cola bien fría para lograr dos dedos de espuma cremosa.',
        'No lo revuelvas fuerte: dejá que se integre solo.'
      ],
      stepsPitcher: [
        'Llená la jarra con cubos grandes de hielo (nunca picado porque se agua rápido).',
        'Verté los {fernet} de Fernet.',
        'Incliná la jarra y agregá lentamente los {cola} de Coca Cola bien helada por la pared interna para controlar la espuma.'
      ]
    },
    {
      id: 'gancia_batido',
      name: 'Gancia Batido',
      category: 'CLÁSICOS ARGENTINOS',
      fromPdf: false,
      art: 'tom_collins',
      note: 'Refrescante, dulce y clásico de las fiestas en familia.',
      ingredients: [
        { id: 'gancia', amount: 70, unit: 'ml' },
        { id: 'lima_limon', amount: 100, unit: 'ml' },
        { id: 'limon', amount: 0.35, unit: 'u', display: '20 ml jugo de limón' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'mucho hielo' }
      ],
      stepsGlass: [
        'Llená el vaso con hielo.',
        'Agregá los {gancia} de Gancia y el jugo de limón ({limon}).',
        'Completá con {lima_limon} de gaseosa lima-limón (Sprite o 7Up) y revolvé bien.'
      ],
      stepsPitcher: [
        'Colocá abundante hielo y rodajas de limón en la jarra.',
        'Verté los {gancia} de Gancia, el jugo de limón ({limon}) y completá con {lima_limon} de gaseosa lima-limón.',
        'Revolvé bien y serví helado.'
      ]
    },
    {
      id: 'vermut_soda',
      name: 'Vermut con Soda',
      category: 'CLÁSICOS ARGENTINOS',
      fromPdf: false,
      art: 'campari',
      note: 'Aperitivo clásico de sobremesa con rodaja de naranja o limón.',
      ingredients: [
        { id: 'vermut', amount: 90, unit: 'ml' },
        { id: 'soda', amount: 90, unit: 'ml' },
        { id: 'naranja', amount: 0.25, unit: 'u', display: '1 rodaja de naranja' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Llená el vaso corto o copa con hielo y la rodaja de naranja ({naranja}).',
        'Serví los {vermut} de vermut rosso.',
        'Completá con un buen chorro de sifón ({soda} de soda) y revolvé suave.'
      ],
      stepsPitcher: [
        'Poné hielo y rodajas de naranja ({naranja}) en la jarra.',
        'Agregá los {vermut} de vermut rosso y los {soda} de soda fría.',
        'Mezclá suavemente y serví como aperitivo.'
      ]
    },
    {
      id: 'negroni',
      name: 'Negroni',
      category: 'CLÁSICOS ARGENTINOS',
      fromPdf: false,
      art: 'campari',
      note: 'Partes iguales de gin, Campari y vermut rosso. Intenso y elegante.',
      ingredients: [
        { id: 'gin', amount: 30, unit: 'ml' },
        { id: 'campari', amount: 30, unit: 'ml' },
        { id: 'vermut', amount: 30, unit: 'ml' },
        { id: 'naranja', amount: 0.25, unit: 'u', display: '1 rodaja/piel de naranja' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo grande' }
      ],
      stepsGlass: [
        'Colocá hielos bien grandes en un vaso corto.',
        'Verté en partes iguales {gin} de gin, {campari} de Campari y {vermut} de vermut rosso.',
        'Revolvé suavemente durante 15 segundos para enfriar y perfumar con la piel de naranja ({naranja}).'
      ],
      stepsPitcher: [
        'En la jarra con mucho hielo mezclá partes iguales: {gin} de gin, {campari} de Campari y {vermut} de vermut rosso.',
        'Revolvé durante 20 segundos para lograr la dilución justa y decorá con rodajas de naranja ({naranja}).'
      ]
    },
    {
      id: 'caipiroska',
      name: 'Caipiroska',
      category: 'CLÁSICOS ARGENTINOS',
      fromPdf: false,
      art: 'caipirinha',
      note: 'Como la Caipirinha pero con vodka: suave, cítrica y rendidora.',
      ingredients: [
        { id: 'vodka', amount: 60, unit: 'ml' },
        { id: 'lima', amount: 0.5, unit: 'u', display: '½ lima en trozos' },
        { id: 'azucar', amount: 2, unit: 'cditas' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Poné los trozos de lima ({lima}) con el azúcar ({azucar}) en el vaso y machacá suave.',
        'Llená con mucho hielo y verté los {vodka} de vodka.',
        'Revolvé bien de abajo hacia arriba.'
      ],
      stepsPitcher: [
        'Machacá suavemente las limas ({lima}) con el azúcar ({azucar}) en la jarra.',
        'Sumá abundante hielo y los {vodka} de vodka, y revolvé muy bien.'
      ]
    },
    {
      id: 'clerico',
      name: 'Clericó Argentino',
      category: 'CLÁSICOS ARGENTINOS',
      fromPdf: false,
      art: 'clerico',
      note: 'Infaltable de la Navidad y Año Nuevo en familia: vino blanco, frutas y frescura.',
      ingredients: [
        { id: 'vino_blanco', amount: 100, unit: 'ml' },
        { id: 'jugo_naranja', amount: 50, unit: 'ml' },
        { id: 'lima_limon', amount: 50, unit: 'ml' },
        { id: 'fruta_estacion', amount: 1, unit: 'porc', display: 'fruta cortada en cubitos' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Colocá cubitos de fruta fresca ({fruta_estacion}) y hielo en un vaso ancho.',
        'Sumá {vino_blanco} de vino blanco frío, {jugo_naranja} de jugo de naranja y {lima_limon} de gaseosa lima-limón.',
        'Revolvé con cuchara para mezclar los sabores.'
      ],
      stepsPitcher: [
        'Cortá la fruta de estación ({fruta_estacion}) en cubitos (durazno, manzana, frutilla, naranja) y ponela en la jarra con 1–2 cdas. de azúcar si querés.',
        'Verté los {vino_blanco} de vino blanco bien frío y los {jugo_naranja} de jugo de naranja.',
        'Dejá reposar 15 minutos en heladera, sumá mucho hielo y los {lima_limon} de gaseosa lima-limón justo antes de servir.'
      ]
    },
    {
      id: 'tequila_sunrise',
      name: 'Tequila Sunrise',
      category: 'CLÁSICOS ARGENTINOS',
      fromPdf: false,
      art: 'sunrise',
      note: 'Efecto atardecer súper vistoso: tequila, naranja y granadina al fondo.',
      ingredients: [
        { id: 'tequila', amount: 50, unit: 'ml' },
        { id: 'jugo_naranja', amount: 120, unit: 'ml' },
        { id: 'granadina', amount: 15, unit: 'ml' },
        { id: 'hielo', amount: 1, unit: 'porc', display: 'hielo' }
      ],
      stepsGlass: [
        'Llená un vaso largo con hielo.',
        'Verté los {tequila} de tequila y los {jugo_naranja} de jugo de naranja, y revolvé.',
        'Por último dejá caer despacito los {granadina} de granadina por el borde interno para que baje y forme el degradado rojo-naranja.'
      ],
      stepsPitcher: [
        'En la jarra con hielo mezclá los {tequila} de tequila con los {jugo_naranja} de jugo de naranja.',
        'Agregá los {granadina} de granadina despacio para teñir el fondo y serví sin revolver de más.'
      ]
    }
  ];

  const RECIPE_CATEGORIES = [
    'GIN',
    'RON',
    'VODKA & CACHAÇA',
    'APEROL',
    'CAMPARI & CYNAR',
    'ESPUMANTE & VINO',
    'CLÁSICOS ARGENTINOS'
  ];

  global.MANADA_DATA = {
    THEMES,
    MANADA_PETS,
    VESSELS,
    DEFAULT_INGREDIENTS,
    DEFAULT_RECIPES,
    RECIPE_CATEGORIES
  };
})(window);
