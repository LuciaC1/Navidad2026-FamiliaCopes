/* ==========================================================================
   js/storage.js — Persistencia de Festividades, Perfil Familiar y Link Compartible
   100% localStorage + URL hash (#ev=...) sin servidores ni registros complejos
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'manada_tragos_v1';

  function uid(prefix = 'id') {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  }

  function createEmptyEvent(name = 'Navidad 2026', theme = 'navidad') {
    return {
      id: uid('ev'),
      name,
      theme,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      inventory: {
        // Stock inicial en fracciones de botella/unidad (ej: 0.25, 0.5, 1)
        // Arranca vacío (o con hielo/azúcar básico si quieren, mejor limpio con 0 para que carguen real)
      },
      customIngredients: [],
      customRecipes: [],
      plan: {}, // { recipeId: numberOfServings (vasos) }
      planPeople: 8,
      shoppingList: [], // [{ id, ingId?, name, qtyText, assignedTo: memberId|null, bought: bool }]
      members: [] // [{ id, name, petId }]
    };
  }

  function createInitialState() {
    const defaultEv = createEmptyEvent('Navidad 2026', 'navidad');
    return {
      activeEventId: defaultEv.id,
      currentUser: null, // { id, name, petId }
      events: [defaultEv]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.events) || parsed.events.length === 0) {
        return createInitialState();
      }
      if (!parsed.events.some((e) => e.id === parsed.activeEventId)) {
        parsed.activeEventId = parsed.events[0].id;
      }
      return parsed;
    } catch (err) {
      console.warn('Error leyendo localStorage, se reinicia estado:', err);
      return createInitialState();
    }
  }

  function saveState(state) {
    try {
      const active = state.events.find((e) => e.id === state.activeEventId);
      if (active) active.updatedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('No se pudo guardar en localStorage:', err);
    }
  }

  function clearAllStorage() {
    localStorage.removeItem(STORAGE_KEY);
  }

  /* ---------- CODIFICACIÓN / DECODIFICACIÓN DE LINK COMPARTIBLE ---------- */
  function bytesToBase64Url(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToBytes(str) {
    let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function compactEventForShare(ev) {
    // Limpiar ceros del inventario y del plan para que el link sea bien cortito
    const inv = {};
    Object.entries(ev.inventory || {}).forEach(([k, v]) => {
      if (v > 0) inv[k] = v;
    });
    const plan = {};
    Object.entries(ev.plan || {}).forEach(([k, v]) => {
      if (v > 0) plan[k] = v;
    });
    return {
      v: 1,
      id: ev.id,
      n: ev.name,
      t: ev.theme,
      p: ev.planPeople || 8,
      i: inv,
      ci: ev.customIngredients || [],
      cr: ev.customRecipes || [],
      pl: plan,
      s: ev.shoppingList || [],
      m: ev.members || []
    };
  }

  function expandSharedEvent(c) {
    return {
      id: c.id || uid('ev'),
      name: c.n || 'Evento compartido',
      theme: c.t || 'navidad',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      planPeople: c.p || 8,
      inventory: c.i || {},
      customIngredients: Array.isArray(c.ci) ? c.ci : [],
      customRecipes: Array.isArray(c.cr) ? c.cr : [],
      plan: c.pl || {},
      shoppingList: Array.isArray(c.s) ? c.s : [],
      members: Array.isArray(c.m) ? c.m : []
    };
  }

  async function buildShareUrl(ev) {
    const payload = JSON.stringify(compactEventForShare(ev));
    const encoded = new TextEncoder().encode(payload);
    let token = '';

    if (typeof CompressionStream !== 'undefined') {
      try {
        const cs = new CompressionStream('deflate-raw');
        const writer = cs.writable.getWriter();
        writer.write(encoded);
        writer.close();
        const compressedBuf = await new Response(cs.readable).arrayBuffer();
        token = 'z1.' + bytesToBase64Url(new Uint8Array(compressedBuf));
      } catch (e) {
        token = 'j1.' + bytesToBase64Url(encoded);
      }
    } else {
      token = 'j1.' + bytesToBase64Url(encoded);
    }

    const base = window.location.href.split('#')[0];
    return `${base}#ev=${token}`;
  }

  async function parseEventFromHash() {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#ev=')) return null;
    const token = hash.slice(4);
    try {
      let jsonStr = '';
      if (token.startsWith('z1.') && typeof DecompressionStream !== 'undefined') {
        const bytes = base64UrlToBytes(token.slice(3));
        const ds = new DecompressionStream('deflate-raw');
        const writer = ds.writable.getWriter();
        writer.write(bytes);
        writer.close();
        const decompressedBuf = await new Response(ds.readable).arrayBuffer();
        jsonStr = new TextDecoder().decode(decompressedBuf);
      } else if (token.startsWith('j1.')) {
        const bytes = base64UrlToBytes(token.slice(3));
        jsonStr = new TextDecoder().decode(bytes);
      } else {
        return null;
      }
      const compact = JSON.parse(jsonStr);
      return expandSharedEvent(compact);
    } catch (err) {
      console.warn('No se pudo leer el link compartido:', err);
      return null;
    }
  }

  global.MANADA_STORAGE = {
    uid,
    createEmptyEvent,
    createInitialState,
    loadState,
    saveState,
    clearAllStorage,
    buildShareUrl,
    parseEventFromHash
  };
})(window);
