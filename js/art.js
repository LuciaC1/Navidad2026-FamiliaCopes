/* ==========================================================================
   js/art.js — Ilustraciones vectoriales artesanales fieles al PDF
   - La Manada (Terma, Preta, Sirón, Koda, Homero, Tortugas) vestida por tema
   - Tragos en estilo acuarela + tinta a mano
   - Botellas / mixers / frutas con nivel de llenado dinámico
   - Adornos temáticos de encabezado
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
        /* Ramita de pino con 3 bayas rojas exacta al PDF */
        return `<svg width="144" height="32" viewBox="0 0 144 32" aria-hidden="true">
          <g stroke="#1E3F31" stroke-width="2" stroke-linecap="round" fill="none">
            <path d="M18 22 Q44 14, 62 15"/>
            <path d="M26 19 L20 12 M34 17 L29 9 M42 15 L38 8 M50 15 L47 8"/>
            <path d="M30 20 L34 26 M40 17 L44 24 M50 16 L54 22"/>
            <path d="M126 22 Q100 14, 82 15"/>
            <path d="M118 19 L124 12 M110 17 L115 9 M102 15 L106 8 M94 15 L97 8"/>
            <path d="M114 20 L110 26 M104 17 L100 24 M94 16 L90 22"/>
          </g>
          <g fill="#A61F26" stroke="#7A141A" stroke-width="1">
            <circle cx="67" cy="14" r="4.8"/>
            <circle cx="76" cy="13" r="4.6"/>
            <circle cx="72" cy="21" r="4.8"/>
          </g>
          <circle cx="66" cy="12.5" r="1.2" fill="#F8DADA"/>
          <circle cx="75" cy="11.5" r="1.2" fill="#F8DADA"/>
          <circle cx="71" cy="19.5" r="1.2" fill="#F8DADA"/>
        </svg>`;
    }
  }

  /* ---------- SOMBREROS / TRAJES DE TEMA PARA LA MANADA ---------- */
  function petThemeHeadgear(themeId, isTurtle) {
    const scale = isTurtle ? 'translate(58, 22) scale(0.42)' : 'translate(60, 26)';
    switch (themeId) {
      case 'anonuevo':
        /* Vincha blanca con estrellitas doradas + brillitos */
        return `<g transform="${scale}">
          <path d="M-24 6 Q0 -10, 24 6" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
          <path d="M-24 6 Q0 -10, 24 6" fill="none" stroke="#18294A" stroke-width="1.6" stroke-linecap="round"/>
          <line x1="-12" y1="-2" x2="-16" y2="-16" stroke="#B28426" stroke-width="2"/>
          <line x1="12" y1="-2" x2="16" y2="-16" stroke="#B28426" stroke-width="2"/>
          <path d="M-16 -24 L-14 -18 L-8 -16 L-14 -14 L-16 -8 L-18 -14 L-24 -16 L-18 -18 Z" fill="#E3B94B" stroke="#8C6214" stroke-width="1"/>
          <path d="M16 -24 L18 -18 L24 -16 L18 -14 L16 -8 L14 -14 L8 -16 L14 -18 Z" fill="#E3B94B" stroke="#8C6214" stroke-width="1"/>
          <path d="M0 -18 L1.5 -13 L6 -11.5 L1.5 -10 L0 -5 L-1.5 -10 L-6 -11.5 L-1.5 -13 Z" fill="#FFFFFF" stroke="#B28426" stroke-width="1"/>
        </g>`;
      case 'cumple':
        /* Bonete colorido de cumpleaños con pompón y confeti */
        return `<g transform="${scale}">
          <path d="M0 -30 L-20 8 Q0 14, 20 8 Z" fill="#C94747" stroke="#2C2520" stroke-width="2"/>
          <path d="M-8 -13 Q0 -9, 8 -13 M-14 0 Q0 4, 14 0" fill="none" stroke="#FAF3E8" stroke-width="3.2"/>
          <circle cx="0" cy="-32" r="5.5" fill="#D49A2A" stroke="#2C2520" stroke-width="1.6"/>
          <circle cx="-28" cy="-14" r="2.8" fill="#1C6B6E"/>
          <circle cx="28" cy="-16" r="2.8" fill="#D49A2A"/>
          <circle cx="24" cy="-2" r="2.2" fill="#C94747"/>
        </g>`;
      case 'asado':
        /* Boina gaucha bien argentina */
        return `<g transform="${scale}">
          <path d="M-24 6 C-26 -8, -8 -16, 6 -15 C22 -14, 28 -3, 22 6 C12 11, -14 11, -24 6 Z" fill="#A13722" stroke="#2D2018" stroke-width="2"/>
          <path d="M-17 7 C-4 10, 8 10, 17 6" fill="none" stroke="#F2E8D8" stroke-width="2"/>
          <path d="M2 -15 L4 -21" stroke="#2D2018" stroke-width="2.4" stroke-linecap="round"/>
        </g>`;
      case 'juntada':
        /* Anteojos de sol cancheros (en lugar de gorro) */
        if (isTurtle) {
          return `<g transform="translate(56, 36) scale(0.45)">
            <rect x="-18" y="-5" width="15" height="10" rx="3" fill="#2B3D69" stroke="#1A2238" stroke-width="2"/>
            <rect x="3" y="-5" width="15" height="10" rx="3" fill="#2B3D69" stroke="#1A2238" stroke-width="2"/>
            <line x1="-3" y1="-1" x2="3" y2="-1" stroke="#1A2238" stroke-width="2"/>
          </g>`;
        }
        return `<g transform="translate(60, 56)">
          <rect x="-23" y="-7" width="19" height="13" rx="4" fill="#2B3D69" stroke="#1A2238" stroke-width="2"/>
          <rect x="4" y="-7" width="19" height="13" rx="4" fill="#2B3D69" stroke="#1A2238" stroke-width="2"/>
          <line x1="-4" y1="-2" x2="4" y2="-2" stroke="#1A2238" stroke-width="2.4"/>
          <line x1="-19" y1="-4" x2="-13" y2="2" stroke="#FFFFFF" stroke-width="1.6" opacity="0.6"/>
          <line x1="8" y1="-4" x2="14" y2="2" stroke="#FFFFFF" stroke-width="1.6" opacity="0.6"/>
        </g>`;
      case 'navidad':
      default:
        /* Gorrito de Papá Noel exacto al PDF */
        return `<g transform="${scale}">
          <path d="M-21 6 C-18 -14, 10 -20, 22 -4 C24 0, 20 6, 16 6 Z" fill="#A62329" stroke="#2C241E" stroke-width="2"/>
          <path d="M-12 -2 C-6 -10, 6 -12, 13 -6" fill="none" stroke="#D85B60" stroke-width="2" opacity="0.5"/>
          <rect x="-23" y="2" width="44" height="9" rx="4.5" fill="#F8F4EC" stroke="#2C241E" stroke-width="1.8"/>
          <circle cx="23" cy="-2" r="5.5" fill="#F8F4EC" stroke="#2C241E" stroke-width="1.8"/>
        </g>`;
    }
  }

  /* ---------- ACCESORIO EN PATITA / COSTADO SEGÚN TEMA ---------- */
  function petThemeProp(themeId, petId) {
    if (themeId === 'asado') {
      /* Alterna jarra de fernet y choripán según la mascota */
      const hasChori = petId === 'siron' || petId === 'homero' || petId === 'tortugas';
      if (hasChori) {
        return `<g transform="translate(96, 86) rotate(-14)">
          <rect x="-15" y="-6" width="30" height="13" rx="6" fill="#D9A86C" stroke="#2D2018" stroke-width="1.8"/>
          <ellipse cx="0" cy="0" rx="13" ry="4" fill="#A13722" stroke="#2D2018" stroke-width="1.4"/>
          <circle cx="-4" cy="0" r="1.2" fill="#3B4F2F"/>
          <circle cx="4" cy="-0.5" r="1.2" fill="#3B4F2F"/>
        </g>`;
      }
      return `<g transform="translate(98, 84)">
        <path d="M8 -8 C15 -8, 15 6, 7 7" fill="none" stroke="#2D2018" stroke-width="2.6"/>
        <path d="M-8 -12 L8 -12 L7 12 C6 15, -6 15, -7 12 Z" fill="#F8F1E5" stroke="#2D2018" stroke-width="1.8"/>
        <path d="M-6 -4 L6 -4 L5 11 L-5 11 Z" fill="#3B2117"/>
        <path d="M-8 -4 C-6 -10, 6 -10, 8 -4 Z" fill="#E9D6BC" stroke="#2D2018" stroke-width="1.4"/>
      </g>`;
    }
    if (themeId === 'anonuevo') {
      /* Ropita/moño blanco + estrellitas */
      return `<g>
        <path d="M48 82 L60 88 L48 94 Z M72 82 L60 88 L72 94 Z" fill="#FFFFFF" stroke="#18294A" stroke-width="1.6"/>
        <circle cx="60" cy="88" r="3.5" fill="#E3B94B" stroke="#18294A" stroke-width="1.4"/>
        <path d="M18 32 L20 37 L25 39 L20 41 L18 46 L16 41 L11 39 L16 37 Z" fill="#E3B94B"/>
        <path d="M104 42 L105.5 46 L109.5 47.5 L105.5 49 L104 53 L102.5 49 L98.5 47.5 L102.5 46 Z" fill="#E3B94B"/>
      </g>`;
    }
    if (themeId === 'juntada') {
      /* Vasito de trago con sorbete */
      return `<g transform="translate(99, 86)">
        <line x1="2" y1="-16" x2="-1" y2="2" stroke="#C25627" stroke-width="2"/>
        <path d="M-7 -9 L7 -9 L5 10 C4 12, -4 12, -5 10 Z" fill="#FCF8F2" stroke="#2B3D69" stroke-width="1.8"/>
        <path d="M-5 -2 L5 -2 L4 9 L-4 9 Z" fill="#C25627" opacity="0.7"/>
      </g>`;
    }
    return '';
  }

  /* ---------- RENDER DE CADA MASCOTA DE LA MANADA ---------- */
  function renderPet(petId, themeId = 'navidad', size = 84) {
    const collarColor = themeId === 'anonuevo'
      ? '#FFFFFF'
      : (themeId === 'asado' ? '#A13722' : null);

    let bodySvg = '';
    const isTurtle = petId === 'tortugas';

    if (petId === 'terma') {
      /* Gatito gris atigrado con ojos verdes y collar rojo con cascabel */
      const col = collarColor || '#A62329';
      bodySvg = `
        <!-- Colita gris -->
        <path d="M84 96 C100 96, 102 74, 92 70" fill="none" stroke="#9EA2A4" stroke-width="7" stroke-linecap="round"/>
        <path d="M84 96 C100 96, 102 74, 92 70" fill="none" stroke="#2C241E" stroke-width="2" stroke-linecap="round"/>
        <!-- Cuerpo sentado -->
        <ellipse cx="60" cy="90" rx="22" ry="18" fill="#9EA2A4" stroke="#2C241E" stroke-width="2.2"/>
        <ellipse cx="60" cy="94" rx="11" ry="11" fill="#F2EFEA"/>
        <!-- Patitas blancas -->
        <ellipse cx="47" cy="104" rx="8" ry="5.5" fill="#F8F5F0" stroke="#2C241E" stroke-width="2"/>
        <ellipse cx="73" cy="104" rx="8" ry="5.5" fill="#F8F5F0" stroke="#2C241E" stroke-width="2"/>
        <!-- Orejas -->
        <polygon points="36,46 39,24 53,36" fill="#9EA2A4" stroke="#2C241E" stroke-width="2.2"/>
        <polygon points="84,46 81,24 67,36" fill="#9EA2A4" stroke="#2C241E" stroke-width="2.2"/>
        <polygon points="40,42 42,30 50,37" fill="#E3B8B2"/>
        <polygon points="80,42 78,30 70,37" fill="#E3B8B2"/>
        <!-- Cabeza -->
        <ellipse cx="60" cy="56" rx="26" ry="22" fill="#9EA2A4" stroke="#2C241E" stroke-width="2.2"/>
        <!-- Rayitas atigradas -->
        <path d="M55 37 L55 44 M60 36 L60 45 M65 37 L65 44" stroke="#5A5F62" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M36 53 L43 54 M35 59 L42 59 M84 53 L77 54 M85 59 L78 59" stroke="#5A5F62" stroke-width="2" stroke-linecap="round"/>
        <!-- Hocico blanco -->
        <ellipse cx="60" cy="64" rx="11" ry="8" fill="#F8F5F0"/>
        <!-- Ojos verdes grandes -->
        <ellipse cx="50" cy="54" rx="5.5" ry="6.2" fill="#8CC152" stroke="#2C241E" stroke-width="1.8"/>
        <ellipse cx="70" cy="54" rx="5.5" ry="6.2" fill="#8CC152" stroke="#2C241E" stroke-width="1.8"/>
        <ellipse cx="50" cy="54" rx="2.2" ry="4" fill="#2C241E"/>
        <ellipse cx="70" cy="54" rx="2.2" ry="4" fill="#2C241E"/>
        <circle cx="48.8" cy="51.8" r="1.2" fill="#FFF"/>
        <circle cx="68.8" cy="51.8" r="1.2" fill="#FFF"/>
        <!-- Nariz y boquita -->
        <polygon points="57,61 63,61 60,64.5" fill="#D4746A"/>
        <path d="M60 64.5 L60 67 M56 68 Q60 65, 64 68" fill="none" stroke="#2C241E" stroke-width="1.7" stroke-linecap="round"/>
        <!-- Bigotes -->
        <path d="M26 58 L39 60 M25 64 L39 64 M94 58 L81 60 M95 64 L81 64" stroke="#2C241E" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Collar y cascabel -->
        <path d="M42 75 Q60 83, 78 75" fill="none" stroke="${col}" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M42 75 Q60 83, 78 75" fill="none" stroke="#2C241E" stroke-width="1.3" stroke-linecap="round"/>
        <circle cx="60" cy="83" r="4.8" fill="#D9A842" stroke="#2C241E" stroke-width="1.6"/>
        <line x1="56.5" y1="83.5" x2="63.5" y2="83.5" stroke="#2C241E" stroke-width="1.2"/>
      `;
    } else if (petId === 'preta') {
      /* Gatita negra con ojos amarillos y collar rojo con cascabel */
      const col = collarColor || '#A62329';
      bodySvg = `
        <path d="M82 96 C98 96, 100 76, 90 72" fill="none" stroke="#222526" stroke-width="7" stroke-linecap="round"/>
        <ellipse cx="60" cy="91" rx="21" ry="17" fill="#222526" stroke="#111" stroke-width="2"/>
        <ellipse cx="48" cy="104" rx="7.5" ry="5" fill="#222526" stroke="#111" stroke-width="1.8"/>
        <ellipse cx="72" cy="104" rx="7.5" ry="5" fill="#222526" stroke="#111" stroke-width="1.8"/>
        <!-- Orejas -->
        <polygon points="36,46 39,23 53,36" fill="#222526" stroke="#111" stroke-width="2"/>
        <polygon points="84,46 81,23 67,36" fill="#222526" stroke="#111" stroke-width="2"/>
        <polygon points="40,42 42,30 50,37" fill="#464A4C"/>
        <polygon points="80,42 78,30 70,37" fill="#464A4C"/>
        <!-- Cabeza -->
        <ellipse cx="60" cy="56" rx="25" ry="22" fill="#222526" stroke="#111" stroke-width="2"/>
        <!-- Ojos amarillos -->
        <ellipse cx="50" cy="54" rx="5.5" ry="6.2" fill="#E8BE3C" stroke="#111" stroke-width="1.6"/>
        <ellipse cx="70" cy="54" rx="5.5" ry="6.2" fill="#E8BE3C" stroke="#111" stroke-width="1.6"/>
        <ellipse cx="50" cy="54" rx="2.3" ry="4.2" fill="#111"/>
        <ellipse cx="70" cy="54" rx="2.3" ry="4.2" fill="#111"/>
        <circle cx="48.5" cy="51.8" r="1.3" fill="#FFF"/>
        <circle cx="68.5" cy="51.8" r="1.3" fill="#FFF"/>
        <!-- Nariz y boquita sutil -->
        <polygon points="58,61 62,61 60,64" fill="#63686A"/>
        <path d="M56 67 Q60 64.5, 64 67" fill="none" stroke="#8C9194" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Bigotes -->
        <path d="M26 58 L39 60 M25 64 L39 64 M94 58 L81 60 M95 64 L81 64" stroke="#222526" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Collar y cascabel -->
        <path d="M42 75 Q60 83, 78 75" fill="none" stroke="${col}" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="60" cy="83" r="4.8" fill="#D9A842" stroke="#111" stroke-width="1.5"/>
      `;
    } else if (petId === 'siron') {
      /* Gatito naranja atigrado con ojos verdes y collar verde oscuro */
      const col = collarColor || '#1E3F31';
      bodySvg = `
        <path d="M84 96 C100 96, 102 74, 92 70" fill="none" stroke="#DA823B" stroke-width="7" stroke-linecap="round"/>
        <path d="M84 96 C100 96, 102 74, 92 70" fill="none" stroke="#2C241E" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="60" cy="90" rx="22" ry="18" fill="#DA823B" stroke="#2C241E" stroke-width="2.2"/>
        <ellipse cx="60" cy="94" rx="11" ry="11" fill="#F8EEE0"/>
        <ellipse cx="47" cy="104" rx="8" ry="5.5" fill="#F8EEE0" stroke="#2C241E" stroke-width="2"/>
        <ellipse cx="73" cy="104" rx="8" ry="5.5" fill="#F8EEE0" stroke="#2C241E" stroke-width="2"/>
        <!-- Orejas -->
        <polygon points="36,46 39,24 53,36" fill="#DA823B" stroke="#2C241E" stroke-width="2.2"/>
        <polygon points="84,46 81,24 67,36" fill="#DA823B" stroke="#2C241E" stroke-width="2.2"/>
        <polygon points="40,42 42,30 50,37" fill="#F2C8B6"/>
        <polygon points="80,42 78,30 70,37" fill="#F2C8B6"/>
        <!-- Cabeza -->
        <ellipse cx="60" cy="56" rx="26" ry="22" fill="#DA823B" stroke="#2C241E" stroke-width="2.2"/>
        <path d="M55 37 L55 44 M60 36 L60 45 M65 37 L65 44" stroke="#9B4A1A" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M36 53 L43 54 M35 59 L42 59 M84 53 L77 54 M85 59 L78 59" stroke="#9B4A1A" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="60" cy="64" rx="11" ry="8" fill="#F8EEE0"/>
        <!-- Ojos verdes -->
        <ellipse cx="50" cy="54" rx="5.5" ry="6.2" fill="#8CC152" stroke="#2C241E" stroke-width="1.8"/>
        <ellipse cx="70" cy="54" rx="5.5" ry="6.2" fill="#8CC152" stroke="#2C241E" stroke-width="1.8"/>
        <ellipse cx="50" cy="54" rx="2.2" ry="4" fill="#2C241E"/>
        <ellipse cx="70" cy="54" rx="2.2" ry="4" fill="#2C241E"/>
        <circle cx="48.8" cy="51.8" r="1.2" fill="#FFF"/>
        <circle cx="68.8" cy="51.8" r="1.2" fill="#FFF"/>
        <polygon points="57,61 63,61 60,64.5" fill="#C96458"/>
        <path d="M60 64.5 L60 67 M56 68 Q60 65, 64 68" fill="none" stroke="#2C241E" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M26 58 L39 60 M25 64 L39 64 M94 58 L81 60 M95 64 L81 64" stroke="#2C241E" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Collar verde oscuro y cascabel -->
        <path d="M42 75 Q60 83, 78 75" fill="none" stroke="${col}" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="60" cy="83" r="4.8" fill="#D9A842" stroke="#2C241E" stroke-width="1.6"/>
      `;
    } else if (petId === 'koda') {
      /* Perrito negro con orejas largas caídas, cejitas claras, hocico gris, pechito blanco y collar rojo */
      const col = collarColor || '#A62329';
      bodySvg = `
        <!-- Orejas largas caídas -->
        <ellipse cx="32" cy="58" rx="9" ry="18" transform="rotate(14 32 58)" fill="#242728" stroke="#111" stroke-width="2"/>
        <ellipse cx="88" cy="58" rx="9" ry="18" transform="rotate(-14 88 58)" fill="#242728" stroke="#111" stroke-width="2"/>
        <!-- Cuerpo / busto -->
        <path d="M38 106 L42 78 L78 78 L82 106 Z" fill="#242728" stroke="#111" stroke-width="2"/>
        <polygon points="53,82 67,82 60,104" fill="#F4F1EA"/>
        <!-- Cabeza -->
        <ellipse cx="60" cy="54" rx="22" ry="22" fill="#242728" stroke="#111" stroke-width="2"/>
        <!-- Cejitas marrones -->
        <ellipse cx="50" cy="43" rx="4" ry="2.2" fill="#9E764E"/>
        <ellipse cx="70" cy="43" rx="4" ry="2.2" fill="#9E764E"/>
        <!-- Hocico gris clarito -->
        <ellipse cx="60" cy="64" rx="13" ry="10" fill="#7D807F" stroke="#111" stroke-width="1.6"/>
        <!-- Ojos miel expresivos -->
        <circle cx="50" cy="51" r="5" fill="#C98A32" stroke="#111" stroke-width="1.5"/>
        <circle cx="70" cy="51" r="5" fill="#C98A32" stroke="#111" stroke-width="1.5"/>
        <circle cx="50" cy="51" r="2.6" fill="#111"/>
        <circle cx="70" cy="51" r="2.6" fill="#111"/>
        <circle cx="48.8" cy="49.5" r="1.2" fill="#FFF"/>
        <circle cx="68.8" cy="49.5" r="1.2" fill="#FFF"/>
        <!-- Nariz y lengüita rosa -->
        <ellipse cx="60" cy="61" rx="5.5" ry="3.8" fill="#1A1A1A"/>
        <path d="M55 68 Q60 72, 65 68" fill="none" stroke="#1A1A1A" stroke-width="1.6"/>
        <path d="M57 69 Q60 77, 63 69 Z" fill="#DF8389" stroke="#1A1A1A" stroke-width="1.2"/>
        <!-- Collar y cascabel -->
        <path d="M40 78 Q60 86, 80 78" fill="none" stroke="${col}" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="60" cy="86" r="5" fill="#D9A842" stroke="#111" stroke-width="1.6"/>
      `;
    } else if (petId === 'homero') {
      /* Perrito gris clarito con manchitas durmiendo "ZzZ", lengüita afuera y collar azul */
      const col = collarColor || '#4B5FA0';
      bodySvg = `
        <!-- Orejas paradas -->
        <path d="M37 46 L31 24 Q44 26, 51 37 Z" fill="#B9B9B5" stroke="#2C241E" stroke-width="2"/>
        <path d="M83 46 L89 24 Q76 26, 69 37 Z" fill="#B9B9B5" stroke="#2C241E" stroke-width="2"/>
        <path d="M38 42 L35 29 Q43 31, 47 38 Z" fill="#E3C3BC"/>
        <path d="M82 42 L85 29 Q77 31, 73 38 Z" fill="#E3C3BC"/>
        <!-- Cuerpo -->
        <path d="M38 106 L41 79 L79 79 L82 106 Z" fill="#B9B9B5" stroke="#2C241E" stroke-width="2"/>
        <circle cx="48" cy="96" r="4" fill="#8C8E8A"/>
        <circle cx="72" cy="92" r="3.5" fill="#8C8E8A"/>
        <!-- Cabeza -->
        <ellipse cx="60" cy="56" rx="25" ry="23" fill="#B9B9B5" stroke="#2C241E" stroke-width="2.2"/>
        <circle cx="43" cy="52" r="4.5" fill="#8E908C" opacity="0.7"/>
        <circle cx="76" cy="56" r="4" fill="#8E908C" opacity="0.7"/>
        <!-- Ojos cerrados durmiendo -->
        <path d="M44 54 Q50 59, 56 54" fill="none" stroke="#2C241E" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M64 54 Q70 59, 76 54" fill="none" stroke="#2C241E" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Hocico gordito y lengüita rosa -->
        <ellipse cx="60" cy="66" rx="14" ry="9.5" fill="#D2D2CE" stroke="#2C241E" stroke-width="1.6"/>
        <ellipse cx="60" cy="62" rx="6" ry="4" fill="#3D3C3A"/>
        <path d="M52 69 Q60 73, 68 69" fill="none" stroke="#2C241E" stroke-width="1.7"/>
        <path d="M56 70 Q60 80, 64 70 Z" fill="#E48F98" stroke="#2C241E" stroke-width="1.4"/>
        <!-- ZzZ flotando -->
        <text x="86" y="42" font-family="Montserrat, sans-serif" font-weight="800" font-size="11" fill="#2C241E">Z</text>
        <text x="95" y="32" font-family="Montserrat, sans-serif" font-weight="800" font-size="9" fill="#2C241E">z</text>
        <!-- Collar azul y cascabel -->
        <path d="M40 81 Q60 89, 80 81" fill="none" stroke="${col}" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="60" cy="89" r="5" fill="#D9A842" stroke="#2C241E" stroke-width="1.6"/>
      `;
    } else {
      /* Las Tortugas: dos tortuguitas (grande verde oscura + chica marrón) */
      bodySvg = `
        <!-- Tortuga grande izquierda (verde oscuro) -->
        <g transform="translate(0, 6)">
          <!-- Patitas -->
          <ellipse cx="26" cy="82" rx="6" ry="5" fill="#7D9668" stroke="#2C241E" stroke-width="1.8"/>
          <ellipse cx="52" cy="82" rx="6" ry="5" fill="#7D9668" stroke="#2C241E" stroke-width="1.8"/>
          <!-- Cabecita mirando a la derecha -->
          <ellipse cx="60" cy="64" rx="9" ry="7.5" fill="#7D9668" stroke="#2C241E" stroke-width="1.8"/>
          <circle cx="63" cy="62" r="1.6" fill="#2C241E"/>
          <path d="M62 67 Q65 68, 67 66" fill="none" stroke="#2C241E" stroke-width="1.3"/>
          <!-- Caparazón verde oscuro -->
          <path d="M16 76 C16 48, 58 48, 58 76 Z" fill="#2D4A3B" stroke="#2C241E" stroke-width="2"/>
          <path d="M24 76 L29 60 L45 60 L50 76 M29 60 L37 51 L45 60 M17 69 L57 69" fill="none" stroke="#DCE2D4" stroke-width="1.3"/>
          <ellipse cx="37" cy="77" rx="22" ry="4" fill="#B9C49B" stroke="#2C241E" stroke-width="1.6"/>
        </g>
        <!-- Tortuga chica derecha (marrón) -->
        <g transform="translate(4, 14)">
          <ellipse cx="75" cy="80" rx="5" ry="4" fill="#8AA374" stroke="#2C241E" stroke-width="1.6"/>
          <ellipse cx="97" cy="80" rx="5" ry="4" fill="#8AA374" stroke="#2C241E" stroke-width="1.6"/>
          <ellipse cx="68" cy="66" rx="7.5" ry="6.5" fill="#8AA374" stroke="#2C241E" stroke-width="1.6"/>
          <circle cx="65.5" cy="64.5" r="1.4" fill="#2C241E"/>
          <path d="M70 76 C70 54, 104 54, 104 76 Z" fill="#7C4E32" stroke="#2C241E" stroke-width="2"/>
          <path d="M76 76 L80 63 L93 63 L97 76 M80 63 L87 56 L93 63 M71 70 L103 70" fill="none" stroke="#E8D8C6" stroke-width="1.2"/>
          <ellipse cx="87" cy="76.5" rx="18" ry="3.5" fill="#C4B696" stroke="#2C241E" stroke-width="1.5"/>
        </g>
      `;
    }

    const headgear = petThemeHeadgear(themeId, isTurtle);
    const prop = petThemeProp(themeId, petId);

    return `<svg width="${size}" height="${size}" viewBox="0 0 120 116" role="img" aria-label="${petId}">
      ${bodySvg}
      ${headgear}
      ${prop}
    </svg>`;
  }

  /* ---------- DIBUJITOS DE TRAGOS ESTILO ACUARELA + TINTA DEL PDF ---------- */
  const DRINK_ART_CATALOG = [
    { id: 'gin_tonic', label: 'Vaso corto + romero' },
    { id: 'tom_collins', label: 'Vaso largo + cereza' },
    { id: 'mojito', label: 'Vaso alto + menta' },
    { id: 'cuba_libre', label: 'Vaso cola + lima' },
    { id: 'daiquiri', label: 'Copa cóctel' },
    { id: 'vodka_soda', label: 'Vaso cristal + limón' },
    { id: 'screwdriver', label: 'Vaso naranja' },
    { id: 'caipirinha', label: 'Vaso caipi + lima' },
    { id: 'aperol_spritz', label: 'Copa Spritz' },
    { id: 'garibaldi', label: 'Vaso espumoso' },
    { id: 'aperol_pomelo', label: 'Copa sin tallo rosa' },
    { id: 'campari', label: 'Vaso rojo rubí' },
    { id: 'cynar_julep', label: 'Vaso ámbar + menta' },
    { id: 'mimosa', label: 'Copa flauta dorada' },
    { id: 'bellini', label: 'Copa flauta durazno' },
    { id: 'tinto_verano', label: 'Copa vino tinto' },
    { id: 'fernet', label: 'Vaso Fernet espuma' },
    { id: 'clerico', label: 'Jarra frutal' },
    { id: 'sunrise', label: 'Trago degradado' }
  ];

  function renderDrinkArt(artId, size = 70) {
    const stroke = '#2E2A26';
    let inner = '';
    switch (artId) {
      case 'gin_tonic':
        inner = `
          <path d="M22 24 L10 8 M16 16 L10 17 M19 19 L14 22 M14 13 L18 10" stroke="#2D573F" stroke-width="2" stroke-linecap="round"/>
          <circle cx="48" cy="30" r="11" fill="#E99A44" stroke="${stroke}" stroke-width="1.6"/>
          <circle cx="48" cy="30" r="7.5" fill="#FBE5B8"/>
          <path d="M16 26 L56 26 L52 68 C50 74, 22 74, 20 68 Z" fill="#DCEEF7" fill-opacity="0.72" stroke="${stroke}" stroke-width="2"/>
          <rect x="24" y="38" width="13" height="13" rx="2" transform="rotate(-10 30 44)" fill="#FFFFFF" fill-opacity="0.7" stroke="#6E92A8" stroke-width="1.3"/>
          <rect x="38" y="46" width="12" height="12" rx="2" transform="rotate(14 44 52)" fill="#FFFFFF" fill-opacity="0.7" stroke="#6E92A8" stroke-width="1.3"/>
          <ellipse cx="36" cy="26" rx="20" ry="4" fill="none" stroke="${stroke}" stroke-width="1.6"/>
        `;
        break;
      case 'tom_collins':
        inner = `
          <circle cx="52" cy="22" r="11" fill="#E8D14A" stroke="${stroke}" stroke-width="1.6"/>
          <circle cx="52" cy="22" r="7.5" fill="#FAF4C3"/>
          <path d="M26 24 Q20 12, 14 10" fill="none" stroke="${stroke}" stroke-width="1.5"/>
          <circle cx="28" cy="27" r="5" fill="#B5222A" stroke="${stroke}" stroke-width="1.4"/>
          <path d="M17 24 L53 24 L49 70 C47 75, 23 75, 21 70 Z" fill="#F3F0B5" fill-opacity="0.72" stroke="${stroke}" stroke-width="2"/>
          <rect x="25" y="38" width="12" height="12" rx="2" fill="#FFF" fill-opacity="0.65" stroke="#ACA66D" stroke-width="1.2"/>
          <ellipse cx="35" cy="24" rx="18" ry="3.6" fill="none" stroke="${stroke}" stroke-width="1.5"/>
        `;
        break;
      case 'mojito':
        inner = `
          <line x1="48" y1="8" x2="40" y2="54" stroke="#2D573F" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M22 24 C10 14, 14 4, 26 16 Z M24 22 C32 8, 42 14, 28 24 Z" fill="#5D9E4C" stroke="${stroke}" stroke-width="1.4"/>
          <path d="M19 20 L51 20 L47 70 C45 75, 25 75, 23 70 Z" fill="#D8EDC8" fill-opacity="0.78" stroke="${stroke}" stroke-width="2"/>
          <path d="M26 42 Q32 34, 36 46 Z" fill="#5D9E4C" opacity="0.85"/>
          <path d="M36 56 Q44 48, 44 60 Z" fill="#7AB648" opacity="0.85"/>
          <rect x="26" y="52" width="11" height="11" rx="2" transform="rotate(-12 31 57)" fill="#FFF" fill-opacity="0.6" stroke="#759A6B" stroke-width="1.2"/>
          <ellipse cx="35" cy="20" rx="16" ry="3.2" fill="none" stroke="${stroke}" stroke-width="1.5"/>
        `;
        break;
      case 'cuba_libre':
        inner = `
          <path d="M46 22 A11 11 0 1 1 58 32 Z" fill="#77AD47" stroke="${stroke}" stroke-width="1.6"/>
          <path d="M18 22 L52 22 L48 70 C46 75, 24 75, 22 70 Z" fill="#5B2C1B" fill-opacity="0.88" stroke="${stroke}" stroke-width="2"/>
          <rect x="24" y="30" width="12" height="12" rx="2" transform="rotate(-8 30 36)" fill="#A36E52" fill-opacity="0.65" stroke="#E5CBB8" stroke-width="1.2"/>
          <rect x="35" y="42" width="12" height="12" rx="2" transform="rotate(14 41 48)" fill="#A36E52" fill-opacity="0.65" stroke="#E5CBB8" stroke-width="1.2"/>
          <ellipse cx="35" cy="22" rx="17" ry="3.5" fill="#8C583F" stroke="${stroke}" stroke-width="1.5"/>
        `;
        break;
      case 'daiquiri':
        inner = `
          <circle cx="52" cy="22" r="9" fill="#85B94E" stroke="${stroke}" stroke-width="1.5"/>
          <circle cx="52" cy="22" r="6" fill="#E3F2C4"/>
          <path d="M15 24 L57 24 C55 44, 17 44, 15 24 Z" fill="#E6F1D0" stroke="${stroke}" stroke-width="2"/>
          <line x1="36" y1="42" x2="36" y2="69" stroke="${stroke}" stroke-width="2.2"/>
          <ellipse cx="36" cy="70" rx="15" ry="3.6" fill="#EDEAE2" stroke="${stroke}" stroke-width="1.8"/>
        `;
        break;
      case 'vodka_soda':
        inner = `
          <path d="M42 28 L55 17 A11 11 0 0 1 56 32 Z" fill="#ECE066" stroke="${stroke}" stroke-width="1.5"/>
          <path d="M17 24 L55 24 L51 68 C49 74, 23 74, 21 68 Z" fill="#E5F1F8" fill-opacity="0.78" stroke="${stroke}" stroke-width="2"/>
          <circle cx="29" cy="44" r="2.2" fill="#FFF" stroke="#85A7BC" stroke-width="1"/>
          <circle cx="40" cy="54" r="2.6" fill="#FFF" stroke="#85A7BC" stroke-width="1"/>
          <circle cx="34" cy="36" r="1.8" fill="#FFF" stroke="#85A7BC" stroke-width="1"/>
          <ellipse cx="36" cy="24" rx="19" ry="3.8" fill="none" stroke="${stroke}" stroke-width="1.5"/>
        `;
        break;
      case 'screwdriver':
        inner = `
          <path d="M46 22 A11 11 0 1 1 58 34 Z" fill="#E88A2A" stroke="${stroke}" stroke-width="1.6"/>
          <path d="M17 24 L55 24 L51 68 C49 74, 23 74, 21 68 Z" fill="#F2AA34" fill-opacity="0.86" stroke="${stroke}" stroke-width="2"/>
          <rect x="25" y="34" width="12" height="12" rx="2" transform="rotate(-10 31 40)" fill="#FCE19A" fill-opacity="0.7" stroke="#B8761A" stroke-width="1.2"/>
          <ellipse cx="36" cy="24" rx="19" ry="3.8" fill="#F7C259" stroke="${stroke}" stroke-width="1.5"/>
        `;
        break;
      case 'caipirinha':
        inner = `
          <circle cx="17" cy="28" r="9" fill="#6AA53E" stroke="${stroke}" stroke-width="1.6"/>
          <circle cx="17" cy="28" r="6" fill="#DFF0B8"/>
          <path d="M19 28 L57 28 L53 68 C51 74, 25 74, 23 68 Z" fill="#DCECC4" fill-opacity="0.82" stroke="${stroke}" stroke-width="2"/>
          <path d="M26 52 L38 46 L36 62 Z" fill="#70A842" stroke="${stroke}" stroke-width="1.2"/>
          <path d="M40 54 L50 48 L48 64 Z" fill="#89BC56" stroke="${stroke}" stroke-width="1.2"/>
          <rect x="28" y="36" width="12" height="11" rx="2" fill="#FFF" fill-opacity="0.7" stroke="#7E9E6E" stroke-width="1.2"/>
          <ellipse cx="38" cy="28" rx="19" ry="3.8" fill="none" stroke="${stroke}" stroke-width="1.5"/>
        `;
        break;
      case 'aperol_spritz':
        inner = `
          <path d="M21 16 L51 16 C54 38, 48 49, 36 50 C24 49, 18 38, 21 16 Z" fill="#EB6C2C" fill-opacity="0.82" stroke="${stroke}" stroke-width="2"/>
          <path d="M26 28 A9 9 0 0 0 43 36 Z" fill="#F5B24C" stroke="${stroke}" stroke-width="1.3"/>
          <line x1="36" y1="50" x2="36" y2="70" stroke="${stroke}" stroke-width="2"/>
          <ellipse cx="36" cy="71" rx="13" ry="3.2" fill="#EDEAE2" stroke="${stroke}" stroke-width="1.6"/>
        `;
        break;
      case 'garibaldi':
        inner = `
          <circle cx="19" cy="28" r="10" fill="#E88A2A" stroke="${stroke}" stroke-width="1.6"/>
          <circle cx="19" cy="28" r="7" fill="#FCD89D"/>
          <path d="M21 26 L57 26 L53 68 C51 74, 27 74, 25 68 Z" fill="#E86228" fill-opacity="0.85" stroke="${stroke}" stroke-width="2"/>
          <path d="M21 28 C26 22, 52 22, 57 28 L56 36 C46 38, 30 38, 22 36 Z" fill="#FBEAD4" stroke="${stroke}" stroke-width="1.4"/>
        `;
        break;
      case 'aperol_pomelo':
        inner = `
          <path d="M22 24 L50 24 C56 46, 54 68, 36 70 C18 68, 16 46, 22 24 Z" fill="#EA7B6B" fill-opacity="0.8" stroke="${stroke}" stroke-width="2"/>
          <path d="M30 28 A9 9 0 0 0 47 34 Z" fill="#F4A89A" stroke="${stroke}" stroke-width="1.4"/>
          <ellipse cx="36" cy="24" rx="14" ry="3.2" fill="none" stroke="${stroke}" stroke-width="1.5"/>
        `;
        break;
      case 'campari':
        inner = `
          <path d="M18 24 A10 10 0 0 1 32 16 L36 28 Z" fill="#E88A2A" stroke="${stroke}" stroke-width="1.5"/>
          <path d="M16 26 L56 26 L52 68 C50 74, 22 74, 20 68 Z" fill="#C42529" fill-opacity="0.86" stroke="${stroke}" stroke-width="2"/>
          <rect x="26" y="38" width="13" height="12" rx="2" transform="rotate(-10 32 44)" fill="#F39B8F" fill-opacity="0.55" stroke="#85171A" stroke-width="1.2"/>
          <ellipse cx="36" cy="26" rx="20" ry="3.8" fill="none" stroke="${stroke}" stroke-width="1.5"/>
        `;
        break;
      case 'cynar_julep':
        inner = `
          <line x1="50" y1="12" x2="42" y2="54" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M24 24 C12 12, 18 4, 28 16 Z M26 22 C36 8, 44 16, 30 24 Z" fill="#4E8C44" stroke="${stroke}" stroke-width="1.4"/>
          <path d="M18 26 L54 26 L50 68 C48 74, 24 74, 22 68 Z" fill="#A9602E" fill-opacity="0.82" stroke="${stroke}" stroke-width="2"/>
          <rect x="26" y="38" width="12" height="12" rx="2" fill="#E4BE99" fill-opacity="0.55" stroke="#683717" stroke-width="1.2"/>
          <ellipse cx="36" cy="26" rx="18" ry="3.6" fill="none" stroke="${stroke}" stroke-width="1.5"/>
        `;
        break;
      case 'mimosa':
        inner = `
          <path d="M28 10 L44 10 L42 42 C41 49, 31 49, 30 42 Z" fill="#F2C957" fill-opacity="0.86" stroke="${stroke}" stroke-width="2"/>
          <line x1="36" y1="48" x2="36" y2="70" stroke="${stroke}" stroke-width="2"/>
          <ellipse cx="36" cy="71" rx="12" ry="3" fill="#EDEAE2" stroke="${stroke}" stroke-width="1.6"/>
        `;
        break;
      case 'bellini':
        inner = `
          <path d="M28 10 L44 10 L42 42 C41 49, 31 49, 30 42 Z" fill="#F29E84" fill-opacity="0.84" stroke="${stroke}" stroke-width="2"/>
          <line x1="36" y1="48" x2="36" y2="70" stroke="${stroke}" stroke-width="2"/>
          <ellipse cx="36" cy="71" rx="12" ry="3" fill="#EDEAE2" stroke="${stroke}" stroke-width="1.6"/>
        `;
        break;
      case 'tinto_verano':
        inner = `
          <path d="M20 18 L52 18 C54 39, 48 49, 36 50 C24 49, 18 39, 20 18 Z" fill="#8C1D35" fill-opacity="0.88" stroke="${stroke}" stroke-width="2"/>
          <path d="M25 27 A8 8 0 0 0 40 34 Z" fill="#E8D75A" stroke="${stroke}" stroke-width="1.3"/>
          <line x1="36" y1="50" x2="36" y2="70" stroke="${stroke}" stroke-width="2"/>
          <ellipse cx="36" cy="71" rx="13" ry="3.2" fill="#EDEAE2" stroke="${stroke}" stroke-width="1.6"/>
        `;
        break;
      case 'fernet':
        inner = `
          <path d="M17 18 L55 18 L50 70 C48 75, 24 75, 22 70 Z" fill="#2F1810" fill-opacity="0.92" stroke="${stroke}" stroke-width="2"/>
          <path d="M17 18 C22 12, 50 12, 55 18 L54 28 C44 31, 28 31, 18 28 Z" fill="#EAD6BA" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="25" y="34" width="12" height="12" rx="2" transform="rotate(-10 31 40)" fill="#7A523B" fill-opacity="0.5" stroke="#C9A88A" stroke-width="1.1"/>
        `;
        break;
      case 'clerico':
        inner = `
          <path d="M52 28 C64 28, 64 56, 50 58" fill="none" stroke="${stroke}" stroke-width="3.2"/>
          <path d="M16 20 L52 20 L48 68 C46 74, 22 74, 20 68 Z" fill="#F2D186" fill-opacity="0.78" stroke="${stroke}" stroke-width="2"/>
          <circle cx="29" cy="54" r="5" fill="#C93B3B"/>
          <circle cx="40" cy="58" r="5" fill="#E8922E"/>
          <circle cx="35" cy="44" r="4.5" fill="#6FA848"/>
          <ellipse cx="34" cy="20" rx="18" ry="3.5" fill="none" stroke="${stroke}" stroke-width="1.5"/>
        `;
        break;
      case 'sunrise':
      default:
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
        break;
    }
    return `<svg width="${size}" height="${Math.round(size * 1.12)}" viewBox="0 0 72 80" aria-hidden="true">${inner}</svg>`;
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

    /* Botella clásica con nivel de líquido proporcional al stock */
    const maxH = 26;
    const liqH = Math.round(maxH * ratio);
    const liqY = 48 - liqH;
    const isSoda = iconId === 'soda_bottle' || iconId === 'cola_bottle';

    return `<svg width="${size}" height="${Math.round(size * 1.15)}" viewBox="0 0 50 58" aria-hidden="true">
      <defs>
        <clipPath id="clip_${iconId}_${Math.round(ratio * 100)}">
          <path d="${isSoda
            ? 'M19 10 L31 10 L31 17 L37 25 L37 49 C37 52, 13 52, 13 49 L13 25 L19 17 Z'
            : 'M21 8 L29 8 L29 19 C35 22, 37 26, 37 30 L37 49 C37 52, 13 52, 13 49 L13 30 C13 26, 15 22, 21 19 Z'}"/>
        </clipPath>
      </defs>
      <!-- Silueta botella -->
      <path d="${isSoda
        ? 'M19 10 L31 10 L31 17 L37 25 L37 49 C37 52, 13 52, 13 49 L13 25 L19 17 Z'
        : 'M21 8 L29 8 L29 19 C35 22, 37 26, 37 30 L37 49 C37 52, 13 52, 13 49 L13 30 C13 26, 15 22, 21 19 Z'}"
        fill="#FAF6EE" stroke="${st}" stroke-width="2"/>
      <!-- Líquido dinámico -->
      ${liqH > 0 ? `<rect x="12" y="${liqY}" width="26" height="${liqH + 4}" fill="${col}" opacity="0.82" clip-path="url(#clip_${iconId}_${Math.round(ratio * 100)})"/>` : ''}
      <!-- Tapita -->
      <rect x="20" y="5" width="10" height="5" rx="1.5" fill="${col}" stroke="${st}" stroke-width="1.6"/>
      <!-- Etiqueta vintage -->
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
