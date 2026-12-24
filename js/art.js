/* ==========================================================================
   js/art.js — Imágenes originales extraídas del PDF + accesorios temáticos
   - Portada Papá Noel en caballo original del PDF + ramita original
   - 6 Mascotas originales del PDF (Terma, Preta, Sirón, Koda, Homero, Tortugas)
     con accesorios intercambiables según la ocasión/tema
   - 18 ilustraciones originales de tragos del PDF + SVG a juego para clásicos AR
   - Botellas / mixers / frutas con nivel de llenado dinámico
   ========================================================================== */

(function (global) {
  'use strict';

  /* ---------- ADORNO SUPERIOR POR TEMA ---------- */
  function renderHeaderOrnament(themeId) {
    switch (themeId) {
      case 'anonuevo':
        return `<svg width="136" height="30" viewBox="0 0 136 30" aria-hidden="true">
          <g fill="none" stroke="var(--ink-accent)" stroke-width="1.6" stroke-linecap="round">
            <path d="M12 15 L44 15 M92 15 L124 15"/>
          </g>
          <g fill="var(--ink-accent)">
            <path d="M68 2 L71 11 L80 14 L71 17 L68 26 L65 17 L56 14 L65 11 Z"/>
            <path d="M48 8 L49.5 12.5 L54 14 L49.5 15.5 L48 20 L46.5 15.5 L42 14 L46.5 12.5 Z" opacity="0.8"/>
            <path d="M88 8 L89.5 12.5 L94 14 L89.5 15.5 L88 20 L86.5 15.5 L82 14 L86.5 12.5 Z" opacity="0.8"/>
          </g>
        </svg>`;
      case 'cumple':
        return `<svg width="140" height="30" viewBox="0 0 140 30" aria-hidden="true">
          <path d="M10 8 Q70 22, 130 8" fill="none" stroke="var(--ink-primary)" stroke-width="1.8"/>
          <polygon points="24,11 36,14 29,24" fill="#C94747"/>
          <polygon points="44,14 58,16 50,26" fill="#D49A2A"/>
          <polygon points="64,16 76,16 70,27" fill="#1C6B6E"/>
          <polygon points="82,16 96,14 90,26" fill="#C94747"/>
          <polygon points="104,14 116,11 111,24" fill="#D49A2A"/>
        </svg>`;
      case 'asado':
        return `<svg width="140" height="30" viewBox="0 0 140 30" aria-hidden="true">
          <g stroke="var(--ink-primary)" stroke-width="1.8" fill="none" stroke-linecap="round">
            <path d="M16 18 Q40 12, 58 15"/>
            <path d="M26 15 L22 9 M36 14 L33 8 M46 14 L44 8"/>
            <path d="M124 18 Q100 12, 82 15"/>
            <path d="M114 15 L118 9 M104 14 L107 8 M94 14 L96 8"/>
          </g>
          <path d="M70 6 C75 12, 76 19, 70 24 C64 19, 65 12, 70 6 Z" fill="var(--ink-accent)"/>
          <circle cx="70" cy="18" r="2.6" fill="#F2E8D8"/>
        </svg>`;
      case 'juntada':
        return `<svg width="140" height="30" viewBox="0 0 140 30" aria-hidden="true">
          <path d="M16 15 L50 15 M90 15 L124 15" stroke="var(--ink-primary)" stroke-width="1.6" stroke-linecap="round"/>
          <circle cx="70" cy="15" r="9" fill="#E39738" stroke="var(--ink-primary)" stroke-width="1.6"/>
          <circle cx="70" cy="15" r="6" fill="#FCF8F2"/>
          <path d="M70 9 L70 21 M64 15 L76 15" stroke="#C25627" stroke-width="1.3"/>
          <circle cx="55" cy="15" r="2.2" fill="var(--ink-accent)"/>
          <circle cx="85" cy="15" r="2.2" fill="var(--ink-accent)"/>
        </svg>`;
      case 'navidad':
      default:
        /* Ramita navideña ORIGINAL del PDF */
        return `<img src="assets/pdf/ornament-navidad.png" alt="" class="pdf-ornament-img" />`;
    }
  }

  /* ---------- LA MANADA ORIGINAL DEL PDF + ACCESORIOS POR TEMA ---------- */
  const PET_PDF_IMG = {
    terma: 'assets/pdf/pet-terma.png',
    preta: 'assets/pdf/pet-preta.png',
    siron: 'assets/pdf/pet-siron.png',
    koda: 'assets/pdf/pet-koda.png',
    homero: 'assets/pdf/pet-homero.png',
    tortugas: 'assets/pdf/pet-tortugas.png'
  };

  function renderPetThemeOverlay(petId, themeId) {
    if (themeId === 'navidad') return '';
    const isTurtle = petId === 'tortugas';

    if (themeId === 'anonuevo') {
      /* Estrellitas doradas y galita/vincha blanca festiva sobre el gorrito */
      return `<svg class="pet-overlay-svg" viewBox="0 0 100 100" aria-hidden="true">
        ${isTurtle ? `
          <path d="M46 28 C48 16, 62 16, 64 28 Z" fill="#FFFFFF" stroke="#18294A" stroke-width="2"/>
          <path d="M55 8 L57 14 L63 16 L57 18 L55 24 L53 18 L47 16 L53 14 Z" fill="#E3B94B"/>
        ` : `
          <path d="M22 30 C24 6, 76 6, 78 30 C64 34, 36 34, 22 30 Z" fill="#FFFFFF" stroke="#18294A" stroke-width="2.2"/>
          <path d="M36 28 L30 10 M64 28 L70 10" stroke="#B28426" stroke-width="2" stroke-linecap="round"/>
          <path d="M30 4 L32 10 L38 12 L32 14 L30 20 L28 14 L22 12 L28 10 Z" fill="#E3B94B" stroke="#8C6214" stroke-width="0.9"/>
          <path d="M70 4 L72 10 L78 12 L72 14 L70 20 L68 14 L62 12 L68 10 Z" fill="#E3B94B" stroke="#8C6214" stroke-width="0.9"/>
          <path d="M50 11 L52 17 L58 19 L52 21 L50 27 L48 21 L42 19 L48 17 Z" fill="#E3B94B"/>
        `}
        <path d="M12 52 L14 56 L18 58 L14 60 L12 64 L10 60 L6 58 L10 56 Z" fill="#E3B94B"/>
        <path d="M88 46 L90 50 L94 52 L90 54 L88 58 L86 54 L82 52 L86 50 Z" fill="#E3B94B"/>
        ${!isTurtle ? `
          <path d="M38 74 L50 80 L38 86 Z M62 74 L50 80 L62 86 Z" fill="#FFFFFF" stroke="#18294A" stroke-width="1.6"/>
          <circle cx="50" cy="80" r="3" fill="#E3B94B" stroke="#18294A" stroke-width="1.2"/>
        ` : ''}
      </svg>`;
    }

    if (themeId === 'cumple') {
      /* Bonete de cumpleaños tapando el gorrito navideño + confeti */
      return `<svg class="pet-overlay-svg" viewBox="0 0 100 100" aria-hidden="true">
        ${isTurtle ? `
          <path d="M56 12 L44 36 Q56 40, 68 36 Z" fill="#C94747" stroke="#2C2520" stroke-width="2"/>
          <circle cx="56" cy="10" r="4" fill="#D49A2A" stroke="#2C2520" stroke-width="1.4"/>
        ` : `
          <path d="M50 2 L24 33 Q50 40, 78 33 Z" fill="#C94747" stroke="#2C2520" stroke-width="2.2"/>
          <path d="M38 17 Q50 22, 62 17 M30 27 Q50 32, 70 27" fill="none" stroke="#FAF3E8" stroke-width="3.6"/>
          <circle cx="50" cy="4" r="5.5" fill="#D49A2A" stroke="#2C2520" stroke-width="1.6"/>
          <path d="M24 33 Q37 40, 50 35 Q64 40, 78 33" fill="none" stroke="#1C6B6E" stroke-width="4" stroke-linecap="round"/>
        `}
        <circle cx="14" cy="24" r="3.2" fill="#1C6B6E"/>
        <circle cx="86" cy="22" r="3.2" fill="#D49A2A"/>
        <circle cx="16" cy="64" r="2.5" fill="#C94747"/>
        <circle cx="86" cy="62" r="2.8" fill="#1C6B6E"/>
      </svg>`;
    }

    if (themeId === 'asado') {
      /* Boina gaucha + jarra de fernet o choripán */
      const hasChori = petId === 'siron' || petId === 'homero' || petId === 'tortugas';
      return `<svg class="pet-overlay-svg" viewBox="0 0 100 100" aria-hidden="true">
        ${isTurtle ? `
          <path d="M40 30 C40 18, 66 18, 68 30 C60 35, 44 35, 40 30 Z" fill="#A13722" stroke="#2D2018" stroke-width="2"/>
          <path d="M54 19 L56 13" stroke="#2D2018" stroke-width="2.2" stroke-linecap="round"/>
        ` : `
          <path d="M20 30 C18 10, 44 4, 62 7 C80 10, 86 22, 78 32 C64 38, 30 38, 20 30 Z" fill="#A13722" stroke="#2D2018" stroke-width="2.4"/>
          <path d="M28 32 C44 37, 62 36, 74 31" fill="none" stroke="#F2E8D8" stroke-width="2.2"/>
          <path d="M54 6 L57 1" stroke="#2D2018" stroke-width="2.8" stroke-linecap="round"/>
        `}
        ${hasChori ? `
          <g transform="translate(80, 82) rotate(-14)">
            <rect x="-15" y="-6" width="30" height="13" rx="6" fill="#D9A86C" stroke="#2D2018" stroke-width="1.8"/>
            <ellipse cx="0" cy="0" rx="13" ry="4" fill="#A13722" stroke="#2D2018" stroke-width="1.4"/>
            <circle cx="-4" cy="0" r="1.2" fill="#3B4F2F"/>
            <circle cx="4" cy="-0.5" r="1.2" fill="#3B4F2F"/>
          </g>
        ` : `
          <g transform="translate(84, 78)">
            <path d="M7 -7 C13 -7, 13 5, 6 6" fill="none" stroke="#2D2018" stroke-width="2.4"/>
            <path d="M-7 -11 L7 -11 L6 11 C5 13, -5 13, -6 11 Z" fill="#F8F1E5" stroke="#2D2018" stroke-width="1.8"/>
            <path d="M-5 -3 L5 -3 L4 10 L-4 10 Z" fill="#3B2117"/>
            <path d="M-7 -3 C-5 -9, 5 -9, 7 -3 Z" fill="#E9D6BC" stroke="#2D2018" stroke-width="1.4"/>
          </g>
        `}
      </svg>`;
    }

    if (themeId === 'juntada') {
      /* Anteojos de sol + vasito de trago */
      return `<svg class="pet-overlay-svg" viewBox="0 0 100 100" aria-hidden="true">
        ${!isTurtle ? `
          <rect x="26" y="42" width="21" height="13" rx="4" fill="#2B3D69" stroke="#18223A" stroke-width="2"/>
          <rect x="53" y="42" width="21" height="13" rx="4" fill="#2B3D69" stroke="#18223A" stroke-width="2"/>
          <line x1="47" y1="47" x2="53" y2="47" stroke="#18223A" stroke-width="2.4"/>
          <line x1="30" y1="45" x2="36" y2="51" stroke="#FFFFFF" stroke-width="1.5" opacity="0.65"/>
          <line x1="57" y1="45" x2="63" y2="51" stroke="#FFFFFF" stroke-width="1.5" opacity="0.65"/>
        ` : ''}
        <g transform="translate(85, 80)">
          <line x1="2" y1="-14" x2="-1" y2="2" stroke="#C25627" stroke-width="2"/>
          <path d="M-7 -8 L7 -8 L5 10 C4 12, -4 12, -5 10 Z" fill="#FCF8F2" stroke="#2B3D69" stroke-width="1.8"/>
          <path d="M-5 -1 L5 -1 L4 9 L-4 9 Z" fill="#C25627" opacity="0.75"/>
        </g>
      </svg>`;
    }

    return '';
  }

  function renderPet(petId, themeId = 'navidad', size = 84) {
    const src = PET_PDF_IMG[petId] || PET_PDF_IMG.terma;
    const overlay = renderPetThemeOverlay(petId, themeId);
    return `
      <span class="pet-stage" style="width:${size}px; height:${size}px;">
        <img src="${src}" alt="${petId}" class="pet-pdf-img" loading="lazy" />
        ${overlay}
      </span>
    `;
  }

  /* ---------- DIBUJITOS DE TRAGOS: ORIGINALES DEL PDF + SVG PARA EXTRAS AR ---------- */
  const DRINK_PDF_IMG = {
    gin_tonic: 'assets/pdf/drink-gin_tonic.png',
    tom_collins: 'assets/pdf/drink-tom_collins.png',
    mojito: 'assets/pdf/drink-mojito.png',
    cuba_libre: 'assets/pdf/drink-cuba_libre.png',
    daiquiri: 'assets/pdf/drink-daiquiri.png',
    vodka_soda: 'assets/pdf/drink-vodka_soda.png',
    screwdriver: 'assets/pdf/drink-screwdriver.png',
    vodka_ginger: 'assets/pdf/drink-vodka_ginger.png',
    caipirinha: 'assets/pdf/drink-caipirinha.png',
    aperol_spritz: 'assets/pdf/drink-aperol_spritz.png',
    garibaldi: 'assets/pdf/drink-garibaldi.png',
    aperol_pomelo: 'assets/pdf/drink-aperol_pomelo.png',
    campari: 'assets/pdf/drink-campari.png',
    cynar_julep: 'assets/pdf/drink-cynar_julep.png',
    campari_tonic: 'assets/pdf/drink-campari_tonic.png',
    mimosa: 'assets/pdf/drink-mimosa.png',
    bellini: 'assets/pdf/drink-bellini.png',
    tinto_verano: 'assets/pdf/drink-tinto_verano.png'
  };

  const DRINK_ART_CATALOG = [
    { id: 'gin_tonic', label: 'Gin Tonic' },
    { id: 'tom_collins', label: 'Tom Collins' },
    { id: 'mojito', label: 'Mojito' },
    { id: 'cuba_libre', label: 'Cuba Libre' },
    { id: 'daiquiri', label: 'Daiquiri' },
    { id: 'vodka_soda', label: 'Vodka Soda' },
    { id: 'screwdriver', label: 'Naranja' },
    { id: 'caipirinha', label: 'Caipirinha' },
    { id: 'aperol_spritz', label: 'Spritz' },
    { id: 'garibaldi', label: 'Garibaldi' },
    { id: 'aperol_pomelo', label: 'Pomelo' },
    { id: 'campari', label: 'Campari' },
    { id: 'cynar_julep', label: 'Cynar' },
    { id: 'mimosa', label: 'Mimosa' },
    { id: 'bellini', label: 'Bellini' },
    { id: 'tinto_verano', label: 'Vino Tinto' },
    { id: 'fernet', label: 'Fernet' },
    { id: 'clerico', label: 'Jarra Clericó' },
    { id: 'lemon_champ', label: 'Lemon Champ' },
    { id: 'sunrise', label: 'Sunrise' }
  ];

  function renderDrinkArt(artId, size = 70) {
    if (DRINK_PDF_IMG[artId]) {
      const h = Math.round(size * 1.15);
      return `<img src="${DRINK_PDF_IMG[artId]}" alt="" class="drink-pdf-img" style="width:${size}px; height:${h}px;" loading="lazy" />`;
    }

    const stroke = '#2E2A26';
    let inner = '';
    if (artId === 'fernet') {
      inner = `
        <path d="M17 18 L55 18 L50 70 C48 75, 24 75, 22 70 Z" fill="#2F1810" fill-opacity="0.92" stroke="${stroke}" stroke-width="2"/>
        <path d="M17 18 C22 12, 50 12, 55 18 L54 28 C44 31, 28 31, 18 28 Z" fill="#EAD6BA" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="25" y="34" width="12" height="12" rx="2" transform="rotate(-10 31 40)" fill="#7A523B" fill-opacity="0.5" stroke="#C9A88A" stroke-width="1.1"/>
      `;
    } else if (artId === 'lemon_champ') {
      inner = `
        <path d="M46 18 C54 8, 62 12, 50 22 Z" fill="#5E9C4B" stroke="${stroke}" stroke-width="1.4"/>
        <circle cx="24" cy="20" r="8" fill="#E8D856" stroke="${stroke}" stroke-width="1.5"/>
        <circle cx="24" cy="20" r="5" fill="#FBF7C6"/>
        <path d="M22 20 L50 20 C51 42, 46 50, 36 51 C26 50, 21 42, 22 20 Z" fill="#F5F3B8" fill-opacity="0.92" stroke="${stroke}" stroke-width="2"/>
        <path d="M21 20 C24 12, 34 11, 37 16 C42 12, 50 14, 51 20 C45 24, 27 24, 21 20 Z" fill="#FFFDF2" stroke="${stroke}" stroke-width="1.6"/>
        <circle cx="32" cy="34" r="1.8" fill="#FFFFFF"/>
        <circle cx="40" cy="40" r="2" fill="#FFFFFF"/>
        <line x1="36" y1="51" x2="36" y2="70" stroke="${stroke}" stroke-width="2"/>
        <ellipse cx="36" cy="71" rx="13" ry="3.2" fill="#EDEAE2" stroke="${stroke}" stroke-width="1.6"/>
      `;
    } else if (artId === 'clerico') {
      inner = `
        <path d="M52 28 C64 28, 64 56, 50 58" fill="none" stroke="${stroke}" stroke-width="3.2"/>
        <path d="M16 20 L52 20 L48 68 C46 74, 22 74, 20 68 Z" fill="#F2D186" fill-opacity="0.78" stroke="${stroke}" stroke-width="2"/>
        <circle cx="29" cy="54" r="5" fill="#C93B3B"/>
        <circle cx="40" cy="58" r="5" fill="#E8922E"/>
        <circle cx="35" cy="44" r="4.5" fill="#6FA848"/>
        <ellipse cx="34" cy="20" rx="18" ry="3.5" fill="none" stroke="${stroke}" stroke-width="1.5"/>
      `;
    } else {
      inner = `
        <defs>
          <linearGradient id="sunGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F6C343"/>
            <stop offset="68%" stop-color="#EE8531"/>
            <stop offset="100%" stop-color="#C4222D"/>
          </linearGradient>
        </defs>
        <path d="M19 20 L53 20 L49 70 C47 75, 25 75, 23 70 Z" fill="url(#sunGrad)" stroke="${stroke}" stroke-width="2"/>
        <circle cx="51" cy="22" r="8" fill="#E88A2A" stroke="${stroke}" stroke-width="1.4"/>
        <ellipse cx="36" cy="20" rx="17" ry="3.5" fill="none" stroke="${stroke}" stroke-width="1.5"/>
      `;
    }
    return `<svg width="${size}" height="${Math.round(size * 1.15)}" viewBox="0 0 72 80" aria-hidden="true">${inner}</svg>`;
  }

  /* ---------- DIBUJITOS DE BOTELLAS / MIXERS / FRUTAS ---------- */
  const BOTTLE_ART_CATALOG = [
    { id: 'bottle_dark', label: 'Botella oscura (Fernet/Vino)', color: '#3B2820' },
    { id: 'bottle_clear', label: 'Botella cristal (Gin/Vodka/Ron)', color: '#78A8BF' },
    { id: 'bottle_red', label: 'Aperitivo rojo (Campari/Aperol)', color: '#C7332A' },
    { id: 'bottle_amber', label: 'Botella ámbar (Gancia/Tequila)', color: '#C98A32' },
    { id: 'bottle_sparkling', label: 'Espumante / Champagne', color: '#365840' },
    { id: 'soda_bottle', label: 'Gaseosa / Tónica / Soda', color: '#2F7D63' },
    { id: 'cola_bottle', label: 'Coca Cola', color: '#4B2316' },
    { id: 'juice_box', label: 'Jugo / Puré', color: '#E8922E' },
    { id: 'citrus', label: 'Limón / Lima / Naranja', color: '#78A83B' },
    { id: 'herbs', label: 'Menta / Romero', color: '#3E7A48' },
    { id: 'ice', label: 'Hielo', color: '#8DC2DC' },
    { id: 'ice_cream', label: 'Helado de limón', color: '#E5DC68' },
    { id: 'sweet', label: 'Azúcar / Almíbar / Extras', color: '#D4A45B' }
  ];

  function renderBottleArt(iconId, fillRatio = 1, size = 48) {
    const ratio = Math.max(0, Math.min(1, fillRatio));
    const entry = BOTTLE_ART_CATALOG.find((b) => b.id === iconId) || BOTTLE_ART_CATALOG[1];
    const col = entry.color;
    const st = '#2E2A26';

    if (iconId === 'citrus') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="30" r="18" fill="${ratio > 0 ? '#85B842' : '#DDD6C8'}" stroke="${st}" stroke-width="2"/>
        <circle cx="28" cy="30" r="13" fill="${ratio > 0 ? '#E8F4BE' : '#F4EFE5'}"/>
        <path d="M28 17 L28 43 M15 30 L41 30 M19 21 L37 39 M37 21 L19 39" stroke="${ratio > 0 ? '#85B842' : '#BEB6A8'}" stroke-width="1.4"/>
      </svg>`;
    }
    if (iconId === 'herbs') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true">
        <path d="M28 48 L28 18" stroke="${st}" stroke-width="2" stroke-linecap="round"/>
        <path d="M28 32 C12 30, 10 16, 26 22 Z" fill="${ratio > 0 ? '#4E8F4B' : '#D5CEC0'}" stroke="${st}" stroke-width="1.8"/>
        <path d="M28 28 C44 26, 46 12, 30 18 Z" fill="${ratio > 0 ? '#68AB58' : '#D5CEC0'}" stroke="${st}" stroke-width="1.8"/>
        <path d="M28 18 C22 8, 34 8, 28 18 Z" fill="${ratio > 0 ? '#4E8F4B' : '#D5CEC0'}" stroke="${st}" stroke-width="1.6"/>
      </svg>`;
    }
    if (iconId === 'ice') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true">
        <rect x="10" y="24" width="18" height="18" rx="3" transform="rotate(-10 19 33)" fill="${ratio > 0 ? '#CDE8F6' : '#E7E1D6'}" stroke="${st}" stroke-width="1.8"/>
        <rect x="26" y="16" width="18" height="18" rx="3" transform="rotate(12 35 25)" fill="${ratio > 0 ? '#B7DDF2' : '#E7E1D6'}" stroke="${st}" stroke-width="1.8"/>
        <rect x="22" y="30" width="16" height="16" rx="3" transform="rotate(6 30 38)" fill="${ratio > 0 ? '#E3F3FC' : '#EFEAE0'}" stroke="${st}" stroke-width="1.8"/>
      </svg>`;
    }
    if (iconId === 'ice_cream') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="21" r="11" fill="${ratio > 0 ? '#F4EF9A' : '#E7E1D6'}" stroke="${st}" stroke-width="1.8"/>
        <circle cx="21" cy="23" r="6.5" fill="${ratio > 0 ? '#FAF7C5' : '#EFEAE0'}" stroke="${st}" stroke-width="1.5"/>
        <circle cx="35" cy="23" r="6.5" fill="${ratio > 0 ? '#ECE47B' : '#E3DDD2'}" stroke="${st}" stroke-width="1.5"/>
        <path d="M14 25 L42 25 L38 47 C37 49, 19 49, 18 47 Z" fill="${ratio > 0 ? '#FAF5EC' : '#EFEAE0'}" stroke="${st}" stroke-width="2" stroke-linejoin="round"/>
        <rect x="20" y="32" width="16" height="8" rx="2" fill="${ratio > 0 ? '#D9CE4E' : '#D5CEC0'}" stroke="${st}" stroke-width="1.2"/>
      </svg>`;
    }
    if (iconId === 'sweet') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true">
        <rect x="14" y="18" width="28" height="30" rx="5" fill="${ratio > 0 ? '#F3DFB8' : '#E6DFD3'}" stroke="${st}" stroke-width="2"/>
        <rect x="12" y="12" width="32" height="7" rx="3" fill="${col}" stroke="${st}" stroke-width="1.8"/>
        <rect x="19" y="27" width="18" height="12" rx="2" fill="#FFFDF8" stroke="${st}" stroke-width="1.2"/>
      </svg>`;
    }
    if (iconId === 'juice_box') {
      const h = Math.round(28 * ratio);
      const y = 48 - h;
      return `<svg width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true">
        <path d="M16 18 L28 10 L40 18 L40 48 L16 48 Z" fill="#FAF5EC" stroke="${st}" stroke-width="2" stroke-linejoin="round"/>
        ${h > 0 ? `<rect x="17" y="${y}" width="22" height="${h}" fill="${col}" opacity="0.82"/>` : ''}
        <path d="M16 18 L40 18" stroke="${st}" stroke-width="1.8"/>
        <circle cx="28" cy="34" r="5" fill="#FFFDF8" stroke="${st}" stroke-width="1.2"/>
      </svg>`;
    }

    const maxH = 26;
    const liqH = Math.round(maxH * ratio);
    const liqY = 48 - liqH;
    const isSoda = iconId === 'soda_bottle' || iconId === 'cola_bottle';
    const clipId = `clip_${iconId}_${Math.round(ratio * 100)}_${size}`;

    return `<svg width="${size}" height="${Math.round(size * 1.15)}" viewBox="0 0 50 58" aria-hidden="true">
      <defs>
        <clipPath id="${clipId}">
          <path d="${isSoda
            ? 'M19 10 L31 10 L31 17 L37 25 L37 49 C37 52, 13 52, 13 49 L13 25 L19 17 Z'
            : 'M21 8 L29 8 L29 19 C35 22, 37 26, 37 30 L37 49 C37 52, 13 52, 13 49 L13 30 C13 26, 15 22, 21 19 Z'}"/>
        </clipPath>
      </defs>
      <path d="${isSoda
        ? 'M19 10 L31 10 L31 17 L37 25 L37 49 C37 52, 13 52, 13 49 L13 25 L19 17 Z'
        : 'M21 8 L29 8 L29 19 C35 22, 37 26, 37 30 L37 49 C37 52, 13 52, 13 49 L13 30 C13 26, 15 22, 21 19 Z'}"
        fill="#FAF6EE" stroke="${st}" stroke-width="2"/>
      ${liqH > 0 ? `<rect x="12" y="${liqY}" width="26" height="${liqH + 4}" fill="${col}" opacity="0.82" clip-path="url(#${clipId})"/>` : ''}
      <rect x="20" y="5" width="10" height="5" rx="1.5" fill="${col}" stroke="${st}" stroke-width="1.6"/>
      <rect x="16" y="31" width="18" height="11" rx="1.5" fill="#FFFDF8" fill-opacity="0.92" stroke="${st}" stroke-width="1.2"/>
      <line x1="19" y1="35" x2="31" y2="35" stroke="${col}" stroke-width="1.6"/>
      <line x1="21" y1="39" x2="29" y2="39" stroke="#8C7E6D" stroke-width="1.2"/>
    </svg>`;
  }

  global.MANADA_ART = {
    renderHeaderOrnament,
    renderPet,
    renderDrinkArt,
    renderBottleArt,
    DRINK_ART_CATALOG,
    BOTTLE_ART_CATALOG
  };
})(window);
