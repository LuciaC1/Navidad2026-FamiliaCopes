/* ==========================================================================
   js/storage.js — Persistencia local + Sincronización en vivo con Supabase
   - Cada fiesta tiene un código corto (ej: NAVIDAD-42) para unirse en 1 toque
   - Aportes de botellas guardados por integrante (contributions[memberId])
     para que nadie pise lo que cargó otro familiar
   - Sincronización en tiempo real vía Supabase si está configurado,
     con respaldo automático en localStorage
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'manada_tragos_v2';

  let sbClient = null;
  let realtimeChannel = null;

  function uid(prefix = 'id') {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  }

  function generateCode(theme = 'navidad') {
    const prefixes = {
      navidad: 'NAVI',
      anonuevo: 'BRINDIS',
      cumple: 'CUMPLE',
      asado: 'ASADO',
      juntada: 'TRAGOS'
    };
    const p = prefixes[theme] || 'FIESTA';
    const num = Math.floor(100 + Math.random() * 900);
    return `${p}-${num}`;
  }

  function normalizeCode(raw) {
    return String(raw || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '');
  }

  function isCloudEnabled() {
    const cfg = global.MANADA_SUPABASE_CONFIG;
    return Boolean(cfg && cfg.url && cfg.anonKey && global.supabase && typeof global.supabase.createClient === 'function');
  }

  function getSupabase() {
    if (!isCloudEnabled()) return null;
    if (!sbClient) {
      const cfg = global.MANADA_SUPABASE_CONFIG;
      sbClient = global.supabase.createClient(cfg.url, cfg.anonKey);
    }
    return sbClient;
  }

  function createEmptyEvent(name = 'Navidad 2026', theme = 'navidad', customCode = '', adminId = null) {
    const code = normalizeCode(customCode) || generateCode(theme);
    return {
      code,
      name,
      theme,
      adminId: adminId || '_pending_creator',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      // inventory compartido entre toda la fiesta: { [ingId]: bottlesNumber }
      inventory: {},
      barActivity: [], // [{ id, memberId, memberName, petId, ingId, ingName, delta, at }]
      customIngredients: [],
      customRecipes: [],
      plan: {},
      planPeople: 8,
      shoppingList: [],
      members: []
    };
  }

  function migrateLegacyEvent(ev) {
    if (!ev.code) ev.code = generateCode(ev.theme || 'navidad');
    if (!ev.inventory) ev.inventory = {};
    // Si venía del formato anterior con aportes separados por integrante, sumarlos al inventario compartido
    if (ev.contributions && typeof ev.contributions === 'object') {
      Object.values(ev.contributions).forEach((bag) => {
        if (!bag || typeof bag !== 'object') return;
        Object.entries(bag).forEach(([ingId, qty]) => {
          const n = Number(qty) || 0;
          if (n > 0) {
            ev.inventory[ingId] = Math.round(((Number(ev.inventory[ingId]) || 0) + n) * 4) / 4;
          }
        });
      });
      delete ev.contributions;
    }
    if (!Array.isArray(ev.customIngredients)) ev.customIngredients = [];
    if (!Array.isArray(ev.barActivity)) ev.barActivity = [];
    if (!Array.isArray(ev.customRecipes)) ev.customRecipes = [];
    if (!ev.plan) ev.plan = {};
    if (!Array.isArray(ev.shoppingList)) ev.shoppingList = [];
    if (!Array.isArray(ev.members)) ev.members = [];
    if (!ev.adminId) {
      ev.adminId = ev.members.length > 0 ? ev.members[0].id : '_pending_creator';
    }
    return ev;
  }

  function createInitialState() {
    const defaultEv = createEmptyEvent('Navidad 2026', 'navidad');
    return {
      activeCode: defaultEv.code,
      currentUser: null, // { id, name, petId }
      events: [defaultEv]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.events) && parsed.events.length > 0) {
          parsed.events = parsed.events.map(migrateLegacyEvent);
          if (!parsed.events.some((e) => e.code === parsed.activeCode)) {
            parsed.activeCode = parsed.events[0].code;
          }
          return parsed;
        }
      }
      // Migrar desde v1 si existía
      const v1Raw = localStorage.getItem('manada_tragos_v1');
      if (v1Raw) {
        const v1 = JSON.parse(v1Raw);
        if (v1 && Array.isArray(v1.events) && v1.events.length > 0) {
          const events = v1.events.map(migrateLegacyEvent);
          return {
            activeCode: events[0].code,
            currentUser: v1.currentUser || null,
            events
          };
        }
      }
    } catch (err) {
      console.warn('Error cargando estado local:', err);
    }
    return createInitialState();
  }

  function saveStateLocal(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('No se pudo guardar en localStorage:', err);
    }
  }

  function clearAllStorage() {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('manada_tragos_v1');
  }

  /* ---------- MERGE SEGURO EN LA NUBE (BARRA COMPARTIDA + MIEMBROS SIN PISAR) ---------- */
  function mergeEvents(remoteEv, localEv, options = {}) {
    if (!remoteEv) return localEv;
    const merged = JSON.parse(JSON.stringify(remoteEv));
    merged.name = localEv.name || merged.name;
    merged.theme = localEv.theme || merged.theme;
    merged.adminId = remoteEv.adminId && remoteEv.adminId !== '_pending_creator'
      ? remoteEv.adminId
      : (localEv.adminId || merged.adminId);
    merged.planPeople = localEv.planPeople || merged.planPeople;
    merged.plan = localEv.plan || merged.plan;
    merged.shoppingList = localEv.shoppingList || merged.shoppingList;
    merged.inventory = { ...(localEv.inventory || {}) };
    merged.barActivity = Array.isArray(localEv.barActivity) ? localEv.barActivity : (remoteEv.barActivity || []);
    delete merged.contributions;

    // Unir miembros por ID sin borrar a los que se sumaron desde otros celulares
    const memberMap = new Map();
    (remoteEv.members || []).forEach((m) => memberMap.set(m.id, m));
    (localEv.members || []).forEach((m) => memberMap.set(m.id, m));
    if (options.removedMemberId) {
      memberMap.delete(options.removedMemberId);
    }
    merged.members = Array.from(memberMap.values());

    // Unir recetas e ingredientes custom por ID
    const recMap = new Map();
    (remoteEv.customRecipes || []).forEach((r) => recMap.set(r.id, r));
    (localEv.customRecipes || []).forEach((r) => recMap.set(r.id, r));
    merged.customRecipes = Array.from(recMap.values());

    const ingMap = new Map();
    (remoteEv.customIngredients || []).forEach((i) => ingMap.set(i.id, i));
    (localEv.customIngredients || []).forEach((i) => ingMap.set(i.id, i));
    merged.customIngredients = Array.from(ingMap.values());

    merged.updatedAt = new Date().toISOString();
    return merged;
  }

  async function pushEventCloud(ev, options = {}) {
    const sb = getSupabase();
    if (!sb) return { ok: false, offline: true };
    try {
      const { data: existing } = await sb
        .from('fiestas')
        .select('data')
        .eq('code', ev.code)
        .maybeSingle();

      const payload = existing && existing.data
        ? mergeEvents(migrateLegacyEvent(existing.data), ev, options)
        : ev;

      const { error } = await sb
        .from('fiestas')
        .upsert({
          code: ev.code,
          data: payload,
          updated_at: new Date().toISOString()
        });

      if (error) {
        console.warn('Supabase upsert error:', error);
        return { ok: false, error };
      }
      return { ok: true, data: payload };
    } catch (err) {
      console.warn('Supabase push exception:', err);
      return { ok: false, error: err };
    }
  }

  async function fetchEventCloud(rawCode) {
    const sb = getSupabase();
    const code = normalizeCode(rawCode);
    if (!sb || !code) return null;
    try {
      const { data, error } = await sb
        .from('fiestas')
        .select('data')
        .eq('code', code)
        .maybeSingle();
      if (error || !data || !data.data) return null;
      return migrateLegacyEvent(data.data);
    } catch (err) {
      console.warn('Supabase fetch exception:', err);
      return null;
    }
  }

  async function deleteEventCloud(rawCode) {
    const sb = getSupabase();
    const code = normalizeCode(rawCode);
    if (!sb || !code) return { ok: false, offline: true };
    try {
      const { error } = await sb.from('fiestas').delete().eq('code', code);
      if (error) {
        console.warn('Supabase delete error:', error);
        return { ok: false, error };
      }
      return { ok: true };
    } catch (err) {
      console.warn('Supabase delete exception:', err);
      return { ok: false, error: err };
    }
  }

  function unsubscribeEventCloud() {
    const sb = getSupabase();
    if (realtimeChannel) {
      try { sb?.removeChannel(realtimeChannel); } catch {}
      realtimeChannel = null;
    }
  }

  function subscribeEventCloud(code, onRemoteUpdate, onRemoteDelete) {
    const sb = getSupabase();
    unsubscribeEventCloud();
    if (!sb || !code) return;

    realtimeChannel = sb
      .channel('fiesta_' + code)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'fiestas', filter: `code=eq.${code}` },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            if (typeof onRemoteDelete === 'function') onRemoteDelete(code);
            return;
          }
          if (payload.new && payload.new.data) {
            onRemoteUpdate(migrateLegacyEvent(payload.new.data));
          }
        }
      )
      .subscribe();
  }

  /* ---------- LINK COMPARTIBLE (EN VIVO ?fiesta=CODE O FALLBACK #ev=...) ---------- */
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

  async function buildShareUrl(ev) {
    const base = window.location.origin + window.location.pathname;
    if (isCloudEnabled()) {
      return `${base}?fiesta=${encodeURIComponent(ev.code)}`;
    }
    // Fallback sin nube: embebe la fiesta en el hash
    const encoded = new TextEncoder().encode(JSON.stringify(ev));
    let token = '';
    if (typeof CompressionStream !== 'undefined') {
      try {
        const cs = new CompressionStream('deflate-raw');
        const writer = cs.writable.getWriter();
        writer.write(encoded);
        writer.close();
        const buf = await new Response(cs.readable).arrayBuffer();
        token = 'z2.' + bytesToBase64Url(new Uint8Array(buf));
      } catch {
        token = 'j2.' + bytesToBase64Url(encoded);
      }
    } else {
      token = 'j2.' + bytesToBase64Url(encoded);
    }
    return `${base}#ev=${token}`;
  }

  function getInviteCodeFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const c = params.get('fiesta');
    return c ? normalizeCode(c) : null;
  }

  async function parseEventFromHash() {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#ev=')) return null;
    const token = hash.slice(4);
    try {
      let jsonStr = '';
      if ((token.startsWith('z2.') || token.startsWith('z1.')) && typeof DecompressionStream !== 'undefined') {
        const bytes = base64UrlToBytes(token.slice(3));
        const ds = new DecompressionStream('deflate-raw');
        const writer = ds.writable.getWriter();
        writer.write(bytes);
        writer.close();
        const buf = await new Response(ds.readable).arrayBuffer();
        jsonStr = new TextDecoder().decode(buf);
      } else if (token.startsWith('j2.') || token.startsWith('j1.')) {
        const bytes = base64UrlToBytes(token.slice(3));
        jsonStr = new TextDecoder().decode(bytes);
      } else {
        return null;
      }
      return migrateLegacyEvent(JSON.parse(jsonStr));
    } catch (err) {
      console.warn('Error leyendo link compartido:', err);
      return null;
    }
  }

  global.MANADA_STORAGE = {
    uid,
    generateCode,
    normalizeCode,
    isCloudEnabled,
    createEmptyEvent,
    loadState,
    saveStateLocal,
    clearAllStorage,
    pushEventCloud,
    fetchEventCloud,
    deleteEventCloud,
    subscribeEventCloud,
    unsubscribeEventCloud,
    buildShareUrl,
    getInviteCodeFromUrl,
    parseEventFromHash
  };
})(window);
