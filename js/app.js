/* ==========================================================================
   js/app.js — Recetario de Tragos de La Manada (Arquitectura en 3 Capas)
   Capa 0: Mis Fiestas (crear / unirse por código o link)
   Capa 1: Adentro de una fiesta — 3 pestañas:
           1. Qué tenemos (barra compartida con aportes por integrante)
           2. Tragos (recetas + disponibles en negro/rojo + paso a paso al tocar)
           3. Compras (lista familiar + "Lo llevo yo" + calculador opcional)
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.MANADA_DATA;
  const ART = window.MANADA_ART;
  const STORAGE = window.MANADA_STORAGE;

  let state = STORAGE.loadState();
  let syncTimer = null;

  const ui = {
    view: 'home', // 'home' | 'event'
    activeTab: 'barra', // 'barra' | 'tragos' | 'compras'
    barSearch: '',
    barCategory: 'all',
    recipeSearch: '',
    recipeCategory: 'ALL',
    shopFilter: 'all', // 'all' | 'mine' | 'unassigned' | 'by_member'
    detail: {
      recipeId: null,
      vesselId: 'vaso_largo',
      qty: 1,
      checkedSteps: {}
    },
    selectedProfilePet: 'terma',
    selectedRecipeArt: 'gin_tonic',
    selectedBottleArt: 'bottle_clear'
  };

  /* ---------- HELPERS DE ESTADO Y APORTES POR INTEGRANTE ---------- */
  function getActiveEvent() {
    if (!state.events || state.events.length === 0) return null;
    let ev = state.events.find((e) => e.code === state.activeCode);
    if (!ev) {
      ev = state.events[0];
      state.activeCode = ev.code;
    }
    return ev;
  }

  function getMyContribKey() {
    return state.currentUser ? state.currentUser.id : '_general';
  }

  function getAllIngredients(ev = getActiveEvent()) {
    return [...DATA.DEFAULT_INGREDIENTS, ...((ev && ev.customIngredients) || [])];
  }

  function getIngredientById(id, ev = getActiveEvent()) {
    return getAllIngredients(ev).find((i) => i.id === id);
  }

  function getAllRecipes(ev = getActiveEvent()) {
    return [...DATA.DEFAULT_RECIPES, ...((ev && ev.customRecipes) || [])];
  }

  function getRecipeById(id, ev = getActiveEvent()) {
    return getAllRecipes(ev).find((r) => r.id === id);
  }

  /* Stock compartido de un ingrediente en la fiesta */
  function getTotalBottles(ingId, ev = getActiveEvent()) {
    if (!ev || !ev.inventory) return 0;
    return Math.round((Number(ev.inventory[ingId]) || 0) * 4) / 4;
  }

  function getAvailableAmount(ingId, ev = getActiveEvent()) {
    const ing = getIngredientById(ingId, ev);
    if (!ing) return 0;
    return getTotalBottles(ingId, ev) * ing.bottleSize;
  }

  function countItemsWithStock(ev = getActiveEvent()) {
    return getAllIngredients(ev).filter((ing) => getTotalBottles(ing.id, ev) > 0).length;
  }

  function persist(syncCloud = true) {
    const ev = getActiveEvent();
    if (ev) ev.updatedAt = new Date().toISOString();
    STORAGE.saveStateLocal(state);

    if (syncCloud && STORAGE.isCloudEnabled() && ev) {
      clearTimeout(syncTimer);
      syncTimer = setTimeout(async () => {
        const res = await STORAGE.pushEventCloud(ev);
        if (res.ok && res.data) {
          const idx = state.events.findIndex((e) => e.code === res.data.code);
          if (idx >= 0) {
            state.events[idx] = res.data;
            STORAGE.saveStateLocal(state);
          }
        }
      }, 250);
    }
  }

  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  /* ---------- FORMATOS ---------- */
  function formatFraction(val) {
    const num = Number(val) || 0;
    if (num <= 0) return '0';
    const whole = Math.floor(num + 0.001);
    const rem = Math.round((num - whole) * 4);
    const fracMap = { 0: '', 1: '¼', 2: '½', 3: '¾', 4: '' };
    if (rem === 4) return String(whole + 1);
    if (whole === 0) return fracMap[rem] || num.toFixed(2);
    return rem === 0 ? String(whole) : `${whole} ${fracMap[rem]}`;
  }

  function formatIngredientAmount(amount, unit) {
    if (unit === 'ml') {
      if (amount >= 1000) {
        const l = (amount / 1000).toFixed(amount % 1000 === 0 ? 0 : 2).replace(/\.?0+$/, '');
        return `${l} L`;
      }
      return `${Math.round(amount)} ml`;
    }
    if (unit === 'g') {
      if (amount >= 1000) {
        const kg = (amount / 1000).toFixed(amount % 1000 === 0 ? 0 : 2).replace(/\.?0+$/, '');
        return `${kg} kg`;
      }
      return `${Math.round(amount)} g`;
    }
    if (unit === 'u') {
      const r = Math.round(amount * 4) / 4;
      return `${formatFraction(r)} u.`;
    }
    if (unit === 'hojas') return `${Math.max(1, Math.round(amount))} hojas`;
    if (unit === 'cditas') {
      const r = Math.round(amount * 2) / 2;
      return `${r} cdita${r === 1 ? '' : 's'}.`;
    }
    if (unit === 'porc') return amount <= 1.2 ? 'a gusto' : `${Math.round(amount)} porc.`;
    return `${Math.round(amount * 10) / 10} ${unit}`;
  }

  function evaluateRecipeStock(recipe, ev = getActiveEvent()) {
    const items = recipe.ingredients.map((req) => {
      const ing = getIngredientById(req.id, ev);
      const avail = getAvailableAmount(req.id, ev);
      const haveEnough = avail >= req.amount;
      const maxServings = req.amount > 0 ? Math.floor(avail / req.amount) : 99;
      return {
        req,
        ing,
        name: ing ? ing.name : req.id,
        avail,
        need: req.amount,
        unit: req.unit,
        optional: Boolean(req.optional),
        haveEnough,
        maxServings
      };
    });
    const required = items.filter((x) => !x.optional);
    const missingRequired = required.filter((x) => !x.haveEnough);
    const canMake = missingRequired.length === 0;
    const maxServings = canMake ? Math.min(...required.map((x) => x.maxServings)) : 0;
    return { recipe, items, missingRequired, missingCount: missingRequired.length, canMake, maxServings };
  }

  /* ---------- NAVEGACIÓN ENTRE CAPA 0 (FIESTAS) Y CAPA 1 (FIESTA ACTIVA) ---------- */
  function openHomeView() {
    ui.view = 'home';
    document.getElementById('view-home').hidden = false;
    document.getElementById('view-event').hidden = true;
    document.getElementById('headerLeftHome').hidden = false;
    document.getElementById('headerLeftEvent').hidden = true;
    document.getElementById('btnShareLink').hidden = true;
    document.getElementById('btnOpenSettings').hidden = true;
    document.getElementById('desktopNav').hidden = true;
    document.getElementById('mobileNav').hidden = true;

    applyTheme();
    renderHome();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function enterEvent(code, tab = 'barra') {
    state.activeCode = code;

    // Si hay nube activa, traer primero los últimos cambios de la familia
    if (STORAGE.isCloudEnabled()) {
      const remoteEv = await STORAGE.fetchEventCloud(code);
      if (remoteEv) {
        const idx = state.events.findIndex((e) => e.code === remoteEv.code);
        if (idx >= 0) state.events[idx] = remoteEv;
        else state.events.unshift(remoteEv);
      }
    }

    const ev = getActiveEvent();

    // Si el usuario actual ya eligió nombre y mascota, asegurarlo en miembros de esta fiesta
    if (state.currentUser) {
      ensureUserInEvent(ev, state.currentUser);
    }

    ui.view = 'event';
    document.getElementById('view-home').hidden = true;
    document.getElementById('view-event').hidden = false;
    document.getElementById('headerLeftHome').hidden = true;
    document.getElementById('headerLeftEvent').hidden = false;
    document.getElementById('btnShareLink').hidden = false;
    document.getElementById('btnOpenSettings').hidden = false;
    document.getElementById('desktopNav').hidden = false;
    document.getElementById('mobileNav').hidden = false;

    persist(true);
    applyTheme();
    switchTab(tab);

    // Suscribirse a cambios en tiempo real en Supabase
    STORAGE.subscribeEventCloud(
      ev.code,
      (remoteEv) => {
        const idx = state.events.findIndex((e) => e.code === remoteEv.code);
        const prevMembers = idx >= 0 ? (state.events[idx].members || []) : [];
        const myId = state.currentUser ? state.currentUser.id : null;

        // Si el usuario estaba en la lista previa y fue sacado por el admin
        const wasMember = myId && prevMembers.some((pm) => pm.id === myId);
        const stillMember = myId && (remoteEv.members || []).some((rm) => rm.id === myId);
        if (wasMember && !stillMember) {
          STORAGE.unsubscribeEventCloud();
          state.events = state.events.filter((e) => e.code !== remoteEv.code);
          state.activeCode = state.events[0] ? state.events[0].code : null;
          STORAGE.saveStateLocal(state);
          if (ui.view === 'event' && state.activeCode !== remoteEv.code) {
            closeModal('modalMembers');
            closeModal('modalSettings');
            openHomeView();
            showToast(`🚪 El administrador te sacó de "${remoteEv.name}"`);
          }
          return;
        }

        const newJoiners = (remoteEv.members || []).filter(
          (rm) => !prevMembers.some((pm) => pm.id === rm.id) && (!myId || rm.id !== myId)
        );

        if (idx >= 0) {
          state.events[idx] = remoteEv;
        } else {
          state.events.push(remoteEv);
        }
        STORAGE.saveStateLocal(state);

        if (ui.view === 'event' && state.activeCode === remoteEv.code) {
          applyTheme();
          renderActiveTab();
          updateNavBadges();
          if (document.getElementById('modalMembers').classList.contains('open')) {
            renderMembersModal();
          }
          if (newJoiners.length > 0) {
            showToast(`🎉 ¡${newJoiners.map((m) => m.name).join(', ')} se unió a la fiesta!`);
          }
        }
      },
      (deletedCode) => {
        state.events = state.events.filter((e) => e.code !== deletedCode);
        state.activeCode = state.events[0] ? state.events[0].code : null;
        STORAGE.saveStateLocal(state);
        if (ui.view === 'event' && deletedCode === ev.code) {
          openHomeView();
          showToast('🗑️ Esta fiesta fue eliminada');
        }
      }
    );
  }

  function isEventAdmin(ev = getActiveEvent()) {
    if (!ev) return false;
    if (ev.adminId === '_pending_creator') return true;
    return Boolean(state.currentUser && ev.adminId === state.currentUser.id);
  }

  function ensureUserInEvent(ev, user) {
    if (!user || !ev) return;
    if (ev.adminId === '_pending_creator') {
      ev.adminId = user.id;
    }
    if (!ev.members.some((m) => m.id === user.id)) {
      ev.members.push({ ...user });
    }
  }

  function switchTab(tabName) {
    ui.activeTab = tabName;
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${tabName}`);
    });
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    renderActiveTab();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderActiveTab() {
    if (ui.activeTab === 'barra') renderBarra();
    if (ui.activeTab === 'tragos') renderTragos();
    if (ui.activeTab === 'compras') renderCompras();
    updateNavBadges();
  }

  /* ---------- TEMA Y HEADER ---------- */
  function applyTheme() {
    const ev = getActiveEvent();
    const themeId = ev ? ev.theme : 'navidad';
    const theme = DATA.THEMES[themeId] || DATA.THEMES.navidad;
    document.documentElement.setAttribute('data-theme', theme.id);

    // Estado sync
    const syncEl = document.getElementById('syncStatusBadge');
    if (STORAGE.isCloudEnabled()) {
      syncEl.textContent = '🟢 En vivo con tu familia';
      syncEl.classList.add('live');
    } else {
      syncEl.textContent = '📱 Modo local (listo para conectar en vivo)';
      syncEl.classList.remove('live');
    }

    if (ev) {
      document.getElementById('headerEventName').textContent = ev.name;
      document.getElementById('headerEventEmoji').textContent = theme.emoji;
      document.getElementById('headerEventCode').textContent = ev.code;

      document.getElementById('eventMiniCover').src = theme.coverImg;
      document.getElementById('eventBannerTitle').textContent = theme.title;
      document.getElementById('eventBannerSub').textContent = theme.tagline;

      const members = ev.members || [];
      document.getElementById('eventMembersCount').textContent = members.length;
      const membersStrip = document.getElementById('eventMembersStrip');
      membersStrip.innerHTML = members.map((m) => `
        <span class="member-mini-pill">
          ${ART.renderPet(m.petId, ev.theme, 22)}
          <span>${escHtml(m.name)}</span>
        </span>
      `).join('');
    }

    // Home portada y manada
    document.getElementById('homeOrnament').innerHTML = ART.renderHeaderOrnament(theme.id);
    document.getElementById('homeCoverImg').src = theme.coverImg;
    document.getElementById('homeManadaShowcase').innerHTML = DATA.MANADA_PETS.map((pet) => `
      <div class="pet-card">
        ${ART.renderPet(pet.id, theme.id, 78)}
        <div class="pet-name">${pet.name}</div>
      </div>
    `).join('');

    renderHeaderProfile();
  }

  function renderHeaderProfile() {
    const ev = getActiveEvent();
    const themeId = ev ? ev.theme : 'navidad';
    const petEl = document.getElementById('headerUserPet');
    const nameEl = document.getElementById('headerUserName');
    if (state.currentUser) {
      petEl.innerHTML = ART.renderPet(state.currentUser.petId, themeId, 30);
      nameEl.textContent = state.currentUser.name;
    } else {
      petEl.innerHTML = ART.renderPet('terma', themeId, 30);
      nameEl.textContent = '¿Quién sos?';
    }
  }

  function updateNavBadges() {
    const ev = getActiveEvent();
    const bottlesCount = countItemsWithStock(ev);
    const readyCount = getAllRecipes(ev).filter((r) => evaluateRecipeStock(r, ev).canMake).length;
    const pendingShop = (ev.shoppingList || []).filter((i) => !i.bought).length;

    const pairs = [
      ['badgeBarraDesktop', 'badgeBarraMobile', bottlesCount],
      ['badgeReadyDesktop', 'badgeReadyMobile', readyCount],
      ['badgeShopDesktop', 'badgeShopMobile', pendingShop]
    ];
    pairs.forEach(([dId, mId, count]) => {
      [dId, mId].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = count;
        el.hidden = count <= 0;
      });
    });

    const statB = document.getElementById('statBottleCount');
    const statR = document.getElementById('statReadyDrinks');
    if (statB) statB.textContent = bottlesCount;
    if (statR) statR.textContent = readyCount;
  }

  /* ========================================================================
     CAPA 0: HOME — MIS FIESTAS
     ======================================================================== */
  function renderHome() {
    const grid = document.getElementById('homeEventsGrid');
    if (state.events.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          Todavía no tenés ninguna fiesta abierta.<br/>
          Tocá <strong>＋ Crear nueva fiesta</strong> o <strong>🔑 Unirme con código</strong> arriba para empezar 🥂.
        </div>`;
      return;
    }
    grid.innerHTML = state.events.map((ev) => {
      const theme = DATA.THEMES[ev.theme] || DATA.THEMES.navidad;
      const bottles = countItemsWithStock(ev);
      const ready = getAllRecipes(ev).filter((r) => evaluateRecipeStock(r, ev).canMake).length;
      const shopPending = (ev.shoppingList || []).filter((i) => !i.bought).length;
      const members = ev.members || [];
      const amAdmin = isEventAdmin(ev);
      return `
        <article class="event-home-card" data-open-event="${escHtml(ev.code)}">
          <div class="event-home-top">
            <h3 class="event-home-title">${theme.emoji} ${escHtml(ev.name)}</h3>
            <span class="event-home-code">${escHtml(ev.code)}</span>
          </div>
          <div class="event-home-meta">
            <span>🍾 ${bottles} en barra</span>
            <span>🍸 ${ready} tragos salen</span>
            <span>🛒 ${shopPending} por comprar</span>
            ${amAdmin ? `<span>👑 Admin</span>` : ''}
          </div>
          ${members.length > 0 ? `
            <div class="event-members-strip">
              ${members.map((m) => `
                <span class="member-mini-pill">
                  ${ART.renderPet(m.petId, ev.theme, 20)}
                  <span>${escHtml(m.name)}${ev.adminId === m.id ? ' 👑' : ''}</span>
                </span>
              `).join('')}
            </div>
          ` : `<div class="helper-note" style="margin:0;">🐾 Todavía no se unió nadie</div>`}
          <div class="event-home-footer">
            <span class="btn btn-primary btn-sm" style="flex:1;">Entrar a la fiesta →</span>
            ${amAdmin
              ? `<button type="button" class="btn btn-outline btn-sm" style="color:var(--missing-color); border-color:var(--missing-border);" data-del-home-event="${escHtml(ev.code)}" title="Eliminar esta fiesta">🗑️ Eliminar</button>`
              : `<button type="button" class="btn btn-outline btn-sm" data-leave-home-event="${escHtml(ev.code)}" title="Salir de esta fiesta">🚪 Salir</button>`}
          </div>
        </article>
      `;
    }).join('');
  }

  function renderMembersModal() {
    const ev = getActiveEvent();
    if (!ev) return;
    const members = ev.members || [];
    const list = ev.shoppingList || [];
    const myId = state.currentUser ? state.currentUser.id : null;
    const body = document.getElementById('membersModalBody');

    if (members.length === 0) {
      body.innerHTML = `
        <div class="empty-state">
          Todavía no se unió nadie a <strong>${escHtml(ev.name)}</strong>.<br/>
          Tocá <strong>🔗 Invitar</strong> para mandar el código <strong>${escHtml(ev.code)}</strong> por WhatsApp.
        </div>`;
      return;
    }

    const amAdmin = isEventAdmin(ev);
    body.innerHTML = `
      ${members.map((m) => {
        const isMe = myId && myId === m.id;
        const isTargetAdmin = ev.adminId === m.id;
        const shopItems = list.filter((it) => it.assignedTo === m.id);
        return `
          <div class="member-joined-card ${isMe ? 'is-me' : ''}">
            <div class="member-head">
              ${ART.renderPet(m.petId, ev.theme, 52)}
              <div style="flex:1; min-width:0;">
                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                  <strong style="font-size:1.02rem; color:var(--ink-primary);">${escHtml(m.name)}</strong>
                  ${isTargetAdmin ? '<span class="recipe-tag">👑 Admin</span>' : ''}
                  ${isMe ? '<span class="recipe-tag">Sos vos</span>' : ''}
                </div>
                <div class="helper-note" style="margin:2px 0 0;">Unido/a a ${escHtml(ev.name)}</div>
              </div>
              ${amAdmin && !isMe && !isTargetAdmin
                ? `<button type="button" class="btn btn-outline btn-sm" style="color:var(--missing-color); border-color:var(--missing-border);" data-kick-member="${escHtml(m.id)}">Sacar</button>`
                : ''}
            </div>
            <div class="member-joined-summary">
              <div><strong>🛒 Lleva de compras:</strong> ${shopItems.length ? escHtml(shopItems.map((i) => `${i.name}${i.bought ? ' ✓' : ''}`).join(' · ')) : '<span style="color:var(--ink-muted);">Sin compras asignadas todavía</span>'}</div>
            </div>
          </div>
        `;
      }).join('')}
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
        <button type="button" class="btn btn-accent" id="btnInviteFromMembers" style="flex:1;">
          🔗 Invitar familiares (${escHtml(ev.code)})
        </button>
        <button type="button" class="btn btn-outline" id="btnLeaveFromMembers">
          🚪 Salir de la fiesta
        </button>
      </div>
    `;
  }

  async function kickMemberFromEvent(memberId) {
    const ev = getActiveEvent();
    if (!ev || !isEventAdmin(ev)) {
      showToast('Solo el administrador puede sacar integrantes');
      return;
    }
    const target = (ev.members || []).find((m) => m.id === memberId);
    if (!target || target.id === ev.adminId) return;
    if (!confirm(`¿Sacar a "${target.name}" de la fiesta "${ev.name}"?`)) return;

    ev.members = ev.members.filter((m) => m.id !== memberId);
    (ev.shoppingList || []).forEach((it) => {
      if (it.assignedTo === memberId && !it.bought) it.assignedTo = null;
    });
    STORAGE.saveStateLocal(state);
    if (STORAGE.isCloudEnabled()) {
      await STORAGE.pushEventCloud(ev, { removedMemberId: memberId });
    }
    applyTheme();
    renderMembersModal();
    if (ui.activeTab === 'compras') renderCompras();
    showToast(`🚪 Sacaste a ${target.name} de la fiesta`);
  }

  async function leaveEventByCode(code) {
    const ev = state.events.find((x) => x.code === code);
    if (!ev) return;
    if (!confirm(`¿Querés salir de la fiesta "${ev.name}"?\nLos demás familiares seguirán viéndola normalmente.`)) return;

    const myId = state.currentUser ? state.currentUser.id : null;
    if (myId) {
      ev.members = (ev.members || []).filter((m) => m.id !== myId);
      if (ev.adminId === myId && ev.members.length > 0) {
        ev.adminId = ev.members[0].id;
      }
      // Dejar sin asignar las compras que tenía tomadas esta persona
      (ev.shoppingList || []).forEach((it) => {
        if (it.assignedTo === myId && !it.bought) it.assignedTo = null;
      });
      if (STORAGE.isCloudEnabled()) {
        await STORAGE.pushEventCloud(ev, { removedMemberId: myId });
      }
    }

    STORAGE.unsubscribeEventCloud();
    state.events = state.events.filter((x) => x.code !== code);
    state.activeCode = state.events[0] ? state.events[0].code : null;
    STORAGE.saveStateLocal(state);

    // Limpiar ?fiesta=... de la URL si había entrado por link de invitación
    if (window.location.search.includes('fiesta=')) {
      history.replaceState(null, '', window.location.pathname);
    }

    closeModal('modalSettings');
    closeModal('modalMembers');
    openHomeView();
    showToast(`🚪 Saliste de "${ev.name}"`);
  }

  async function deleteEventByCode(code) {
    const ev = state.events.find((x) => x.code === code);
    if (!ev) return;
    if (!isEventAdmin(ev)) {
      showToast('Solo el administrador que creó la fiesta puede eliminarla');
      return;
    }
    const msg = STORAGE.isCloudEnabled()
      ? `⚠️ ¿Seguro/a que querés ELIMINAR permanentemente la fiesta "${ev.name}" (${ev.code})? Se borrará también para los demás familiares.`
      : `⚠️ ¿Seguro/a que querés ELIMINAR permanentemente la fiesta "${ev.name}"?`;
    if (!confirm(msg)) return;

    if (STORAGE.isCloudEnabled()) {
      await STORAGE.deleteEventCloud(code);
    }
    state.events = state.events.filter((x) => x.code !== code);
    state.activeCode = state.events[0] ? state.events[0].code : null;
    STORAGE.saveStateLocal(state);
    closeModal('modalSettings');
    openHomeView();
    showToast(`🗑️ Eliminamos la fiesta "${ev.name}"`);
  }

  /* ========================================================================
     PESTAÑA 1: QUÉ TENEMOS (BARRA COMPARTIDA CON APORTES POR INTEGRANTE)
     ======================================================================== */
  function renderBarra() {
    const ev = getActiveEvent();
    const allIngs = getAllIngredients(ev);
    const q = ui.barSearch.trim().toLowerCase();

    const filtered = allIngs.filter((ing) => {
      const totalQty = getTotalBottles(ing.id, ev);
      if (ui.barCategory === 'in_stock' && totalQty <= 0) return false;
      if (['alcohol', 'mixer', 'extra'].includes(ui.barCategory) && ing.category !== ui.barCategory) return false;
      if (q && !ing.name.toLowerCase().includes(q)) return false;
      return true;
    });

    const container = document.getElementById('inventoryContainer');
    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state">No hay botellas en esta vista. Probá cambiando el filtro o tocá <strong>"+ Otra botella / gaseosa"</strong>.</div>`;
      return;
    }

    const catLabels = {
      alcohol: 'BOTELLAS DE ALCOHOL',
      mixer: 'GASEOSAS, JUGOS Y MIXERS',
      extra: 'HIELO, FRUTAS Y EXTRAS'
    };
    const groups = { alcohol: [], mixer: [], extra: [] };
    filtered.forEach((ing) => (groups[ing.category] || groups.extra).push(ing));

    container.innerHTML = Object.entries(groups)
      .filter(([, list]) => list.length > 0)
      .map(([cat, list]) => `
        <div class="section-divider"><span>[ ${catLabels[cat]} ]</span></div>
        <div class="inventory-grid">
          ${list.map((ing) => {
            const qty = getTotalBottles(ing.id, ev);
            const whole = Math.floor(qty + 0.001);
            const frac = Math.round((qty - whole) * 4) / 4;
            const unitShort = ing.unit === 'ml' ? 'bot.' : 'u.';
            const readout = qty <= 0
              ? 'Todavía no hay (0)'
              : `${formatFraction(qty)} ${unitShort} · ${formatIngredientAmount(qty * ing.bottleSize, ing.unit)}`;

            return `
              <div class="bottle-card ${qty > 0 ? 'has-stock' : ''}">
                <div class="bottle-top">
                  <div class="bottle-art">${ART.renderBottleArt(ing.icon, Math.min(1, qty), 48)}</div>
                  <div class="bottle-info">
                    <h4 class="bottle-name">${escHtml(ing.name)}</h4>
                    <div class="bottle-meta">1 = ${escHtml(ing.packLabel)}</div>
                    <div class="bottle-stock-readout">${escHtml(readout)}</div>
                  </div>
                </div>

                <div class="bottle-controls">
                  <div class="whole-stepper-row">
                    <button type="button" class="stepper-btn whole-btn" data-inv-whole="${escHtml(ing.id)}" data-delta="-1" ${qty <= 0 ? 'disabled' : ''}>−1</button>
                    <div class="whole-count-box">
                      <span class="whole-count-num">${formatFraction(qty)}</span>
                      <span class="whole-count-sub">${ing.unit === 'ml' ? (qty === 1 ? 'botella' : 'botellas') : 'unidades'}</span>
                    </div>
                    <button type="button" class="stepper-btn whole-btn whole-plus" data-inv-whole="${escHtml(ing.id)}" data-delta="1">＋1</button>
                  </div>
                  <div class="fraction-extra-row">
                    <span class="frac-label">¿Empezada?</span>
                    <div class="fraction-presets">
                      ${[0.25, 0.5, 0.75].map((f) => {
                        const isOn = Math.abs(frac - f) < 0.01;
                        return `<button type="button" class="frac-btn ${isOn ? 'active' : ''}" data-inv-frac="${escHtml(ing.id)}" data-frac="${f}">+${formatFraction(f)}</button>`;
                      }).join('')}
                      ${qty > 0 ? `<button type="button" class="frac-btn frac-clear" data-inv-set="${escHtml(ing.id)}" data-val="0" title="Vaciar a 0">0</button>` : ''}
                    </div>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `).join('');
  }

  function recordBarActivity(ev, ingId, delta) {
    if (!ev || !delta || Math.abs(delta) < 0.01) return;
    if (!Array.isArray(ev.barActivity)) ev.barActivity = [];
    const ing = getIngredientById(ingId, ev);
    const ingName = ing ? ing.name : ingId;
    const memberId = state.currentUser ? state.currentUser.id : '_anon';
    const memberName = state.currentUser ? state.currentUser.name : 'Alguien';
    const petId = state.currentUser ? state.currentUser.petId : 'terma';

    // Consolidar con la entrada existente de la misma persona y misma botella para que se vea limpio (ej: "Lucía: +2 Gin")
    const existingIdx = ev.barActivity.findIndex(
      (a) => a.memberId === memberId && a.ingId === ingId
    );
    if (existingIdx >= 0) {
      const nextDelta = Math.round((ev.barActivity[existingIdx].delta + delta) * 4) / 4;
      if (nextDelta <= 0) {
        ev.barActivity.splice(existingIdx, 1);
      } else {
        ev.barActivity[existingIdx].delta = nextDelta;
        ev.barActivity[existingIdx].memberName = memberName;
        ev.barActivity[existingIdx].petId = petId;
        ev.barActivity[existingIdx].at = new Date().toISOString();
      }
      return;
    }

    if (delta > 0) {
      ev.barActivity.unshift({
        id: STORAGE.uid('act'),
        memberId,
        memberName,
        petId,
        ingId,
        ingName,
        delta: Math.round(delta * 4) / 4,
        at: new Date().toISOString()
      });
    }
  }

  function updateInventory(ingId, newVal, trackActivity = true) {
    const ev = getActiveEvent();
    if (!ev) return;
    if (!ev.inventory) ev.inventory = {};
    const prev = Math.round((Number(ev.inventory[ingId]) || 0) * 4) / 4;
    const clean = Math.max(0, Math.round(newVal * 4) / 4);
    const delta = Math.round((clean - prev) * 4) / 4;

    if (clean <= 0) {
      delete ev.inventory[ingId];
    } else {
      ev.inventory[ingId] = clean;
    }

    if (trackActivity && delta !== 0) {
      recordBarActivity(ev, ingId, delta);
    }

    persist(true);
    renderBarra();
    updateNavBadges();
  }

  /* ========================================================================
     PESTAÑA 2: TRAGOS (RECETARIO + DISPONIBLES + PASO A PASO AL TOCAR)
     ======================================================================== */
  function renderTragos() {
    const ev = getActiveEvent();
    const allRecipes = getAllRecipes(ev);
    const cats = Array.from(new Set([...DATA.RECIPE_CATEGORIES, ...allRecipes.map((r) => r.category)]));

    document.getElementById('recipeCategoryPills').innerHTML = [
      `<button type="button" class="filter-pill ${ui.recipeCategory === 'ALL' ? 'active' : ''}" data-rcat="ALL">Todos (${allRecipes.length})</button>`,
      ...cats.map((c) => `<button type="button" class="filter-pill ${ui.recipeCategory === c ? 'active' : ''}" data-rcat="${escHtml(c)}">${escHtml(c)}</button>`)
    ].join('');

    const q = ui.recipeSearch.trim().toLowerCase();
    const filtered = allRecipes.filter((r) => {
      if (ui.recipeCategory !== 'ALL' && r.category !== ui.recipeCategory) return false;
      if (!q) return true;
      const ingNames = r.ingredients.map((i) => (getIngredientById(i.id, ev)?.name || i.id).toLowerCase()).join(' ');
      return r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q) || ingNames.includes(q);
    });

    const evaluated = filtered.map((r) => evaluateRecipeStock(r, ev));
    const ready = evaluated.filter((e) => e.canMake).sort((a, b) => b.maxServings - a.maxServings);
    const missing = evaluated.filter((e) => !e.canMake).sort((a, b) => a.missingCount - b.missingCount);

    document.getElementById('readyCountLabel').textContent = ready.length;
    document.getElementById('missingCountLabel').textContent = missing.length;

    const readyGrid = document.getElementById('readyRecipesGrid');
    readyGrid.innerHTML = ready.length === 0
      ? `<div class="empty-state" style="grid-column: 1 / -1;">Todavía no completás un trago con lo cargado. Sumá botellas en <strong>Qué tenemos</strong> y acá te aparecen los listos para servir 🍸.</div>`
      : ready.map((evR) => renderDrinkUnifiedCard(evR)).join('');

    const missingGrid = document.getElementById('missingRecipesGrid');
    missingGrid.innerHTML = missing.length === 0
      ? `<div class="empty-state" style="grid-column: 1 / -1;">🎉 ¡Tenés ingredientes para hacer TODOS los tragos de esta lista!</div>`
      : missing.map((evR) => renderDrinkUnifiedCard(evR)).join('');
  }

  function renderDrinkUnifiedCard(evR) {
    const r = evR.recipe;
    const missingNames = evR.missingRequired.map((m) => m.name);
    const badgeMsg = evR.canMake
      ? `Salen hasta ${evR.maxServings} vaso${evR.maxServings === 1 ? '' : 's'}`
      : (evR.missingCount === 1
        ? `Solo falta: ${missingNames[0]}`
        : `Faltan ${evR.missingCount} ingredientes`);

    return `
      <article class="avail-card drink-tap-card ${evR.canMake ? 'ready' : 'almost'}" data-open-drink="${escHtml(r.id)}">
        <div class="avail-head">
          <div style="width:60px; flex-shrink:0; display:flex; justify-content:center;">${ART.renderDrinkArt(r.art, 58)}</div>
          <div style="flex:1; min-width:0;">
            <h4 class="recipe-name" style="font-size:1.6rem; margin-bottom:4px;">${escHtml(r.name)}</h4>
            <span class="avail-status-badge ${evR.canMake ? 'ready' : 'missing'}">
              ${evR.canMake ? '✅' : '⚠️'} ${escHtml(badgeMsg)}
            </span>
          </div>
        </div>

        <ul class="ing-checklist">
          ${evR.items.map((it) => {
            const cls = it.haveEnough || it.optional ? 'ing-have' : 'ing-missing';
            return `
              <li class="${cls}">
                <span>${it.haveEnough ? '✓' : (it.optional ? '○' : '✕')} ${escHtml(it.name)} ${it.optional ? '<small>(opc.)</small>' : ''}</span>
                <span class="ing-qty-pill"><strong>${escHtml(formatIngredientAmount(it.need, it.unit))}</strong> · ${it.avail > 0 ? `hay ${escHtml(formatIngredientAmount(it.avail, it.unit))}` : 'falta'}</span>
              </li>
            `;
          }).join('')}
        </ul>

        <div class="recipe-card-actions" style="margin-top:auto;">
          <button type="button" class="btn btn-primary btn-sm" data-open-drink="${escHtml(r.id)}">🫗 Ver paso a paso</button>
          ${!evR.canMake
            ? `<button type="button" class="btn btn-accent btn-sm" data-add-missing-shop="${escHtml(r.id)}">🛒 Pedir faltantes</button>`
            : ''}
        </div>
      </article>
    `;
  }

  /* ========================================================================
     CAPA 2 MODAL: PASO A PASO DIRECTO AL TOCAR UN TRAGO
     ======================================================================== */
  function openDrinkDetail(recipeId) {
    ui.detail.recipeId = recipeId;
    ui.detail.qty = 1;
    ui.detail.checkedSteps = {};
    renderDrinkDetailModal();
    openModal('modalDrinkDetail');
  }

  function renderDrinkDetailModal() {
    const recipe = getRecipeById(ui.detail.recipeId);
    if (!recipe) return;
    const vessel = DATA.VESSELS.find((v) => v.id === ui.detail.vesselId) || DATA.VESSELS[1];
    const totalFactor = vessel.factor * ui.detail.qty;

    document.getElementById('drinkDetailTitle').textContent = recipe.name;

    const rawSteps = vessel.isPitcher
      ? (recipe.stepsPitcher && recipe.stepsPitcher.length ? recipe.stepsPitcher : recipe.stepsGlass)
      : (recipe.stepsGlass || []);

    const formattedSteps = rawSteps.map((st) =>
      st.replace(/\{([a-z0-9_]+)\}/gi, (_, key) => {
        const req = recipe.ingredients.find((i) => i.id === key);
        return req ? formatIngredientAmount(req.amount * totalFactor, req.unit) : key;
      })
    );

    document.getElementById('drinkDetailBody').innerHTML = `
      <div style="display:flex; align-items:center; gap:14px; margin-bottom:14px;">
        ${ART.renderDrinkArt(recipe.art, 64)}
        <p class="recipe-note" style="margin:0; font-size:1.25rem;">${escHtml(recipe.note)}</p>
      </div>

      <div class="form-label">1. ¿En qué vaso o jarra lo preparás?</div>
      <div class="vessel-grid" style="margin:6px 0 12px;">
        ${DATA.VESSELS.map((v) => `
          <button type="button" class="vessel-card ${v.id === vessel.id ? 'selected' : ''}" data-detail-vessel="${v.id}" style="padding:10px 6px;">
            <span class="vessel-icon" style="font-size:1.4rem;">${v.icon}</span>
            <span class="vessel-title" style="font-size:0.82rem;">${escHtml(v.name)}</span>
            <span class="vessel-sub">${escHtml(v.capacity)}</span>
          </button>
        `).join('')}
      </div>

      <div class="plan-row" style="margin-bottom:14px;">
        <strong>Cantidad de ${vessel.isPitcher ? 'jarras' : 'vasos'}:</strong>
        <div class="plan-controls" style="width:auto;">
          <button type="button" class="stepper-btn" id="btnDetailQtyMinus">−</button>
          <strong style="min-width:34px; text-align:center; font-size:1.1rem;">${ui.detail.qty}</strong>
          <button type="button" class="stepper-btn" id="btnDetailQtyPlus">＋</button>
        </div>
      </div>

      <div class="scaled-measures-box">
        <strong style="color:var(--ink-primary);">📋 Medidas para ${ui.detail.qty} × ${escHtml(vessel.name)}:</strong>
        <div class="scaled-measures-grid">
          ${recipe.ingredients.map((req) => {
            const ing = getIngredientById(req.id);
            return `
              <div class="scaled-ing-chip">
                <span>${escHtml(ing ? ing.name : req.id)}</span>
                <strong style="color:var(--ink-accent);">${escHtml(formatIngredientAmount(req.amount * totalFactor, req.unit))}</strong>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="form-label">2. Paso a paso (tocá para tildar):</div>
      <div class="step-list">
        ${formattedSteps.map((text, idx) => {
          const checked = Boolean(ui.detail.checkedSteps[idx]);
          return `
            <div class="step-item ${checked ? 'checked' : ''}" data-detail-step="${idx}">
              <div class="step-num">${checked ? '✓' : idx + 1}</div>
              <div class="step-text">${escHtml(text)}</div>
            </div>
          `;
        }).join('')}
      </div>

      <button type="button" class="btn btn-primary" id="btnDetailDeduct" style="width:100%;">
        ✅ ¡Listo! Descontar lo usado de mi barra
      </button>
    `;
  }

  /* ========================================================================
     PESTAÑA 3: COMPRAS (LISTA SIMPLE + MI LISTA + POR INTEGRANTE + CALCULADOR)
     ======================================================================== */
  function addItemToShoppingList({ ingId = null, name, qtyText, packs = 1, assignedTo = null }) {
    const ev = getActiveEvent();
    const numPacks = Math.max(0.25, Number(packs) || 1);
    const adderId = state.currentUser ? state.currentUser.id : null;
    const adderName = state.currentUser ? state.currentUser.name : null;
    const existing = ev.shoppingList.find((it) =>
      !it.bought && ((ingId && it.ingId === ingId) || (!ingId && it.name.toLowerCase() === name.toLowerCase()))
    );
    if (existing) {
      existing.packs = numPacks;
      existing.qtyText = qtyText;
      if (assignedTo && !existing.assignedTo) existing.assignedTo = assignedTo;
      if (!existing.addedByName && adderName) {
        existing.addedById = adderId;
        existing.addedByName = adderName;
      }
      return false;
    }
    ev.shoppingList.push({
      id: STORAGE.uid('shop'),
      ingId,
      name,
      packs: numPacks,
      qtyText,
      assignedTo,
      addedById: adderId,
      addedByName: adderName,
      bought: false,
      addedToBar: 0
    });
    return true;
  }

  function populateShopIngredientSelect() {
    const sel = document.getElementById('newShopIngSelect');
    if (!sel) return;
    const prev = sel.value;
    const allIngs = getAllIngredients();
    const groups = {
      alcohol: { label: '🍾 Alcoholes', items: [] },
      mixer: { label: '🥤 Gaseosas y Jugos', items: [] },
      extra: { label: '🍋 Hielo, Frutas y Extras', items: [] }
    };
    allIngs.forEach((ing) => (groups[ing.category] || groups.extra).items.push(ing));

    sel.innerHTML = [
      `<option value="" disabled ${!prev ? 'selected' : ''}>Elegí botella o ingrediente...</option>`,
      ...Object.values(groups).map((g) => `
        <optgroup label="${g.label}">
          ${g.items.map((i) => `<option value="${escHtml(i.id)}">${escHtml(i.name)} (${escHtml(i.packLabel)})</option>`).join('')}
        </optgroup>
      `),
      `<optgroup label="Otros">
        <option value="__custom__">✏️ Otro ítem (vasos, carbón, snacks...)</option>
      </optgroup>`
    ].join('');

    if (prev && Array.from(sel.options).some((o) => o.value === prev)) {
      sel.value = prev;
    }
  }

  function renderCompras() {
    const ev = getActiveEvent();
    if (!ev) return;
    populateShopIngredientSelect();
    const list = ev.shoppingList || [];
    const barAdded = (ev.barActivity || []).filter((a) => a.delta > 0);
    const members = ev.members || [];
    const myId = state.currentUser ? state.currentUser.id : null;

    const mineCount = myId ? list.filter((i) => i.assignedTo === myId).length : 0;
    const unassignedCount = list.filter((i) => !i.assignedTo).length;

    document.getElementById('shopCountAll').textContent = list.length;
    document.getElementById('shopCountMine').textContent = mineCount;
    document.getElementById('shopCountUnassigned').textContent = unassignedCount;
    const barAddedEl = document.getElementById('shopCountBarAdded');
    if (barAddedEl) barAddedEl.textContent = barAdded.length;

    document.querySelectorAll('#shopFilterPills [data-shopfilter]').forEach((b) => {
      b.classList.toggle('active', b.dataset.shopfilter === ui.shopFilter);
    });

    const box = document.getElementById('shoppingContainer');

    if (ui.shopFilter === 'bar_added') {
      if (barAdded.length === 0) {
        box.innerHTML = `<div class="empty-state">
          Todavía nadie sumó botellas desde casa en <strong>Qué tenemos</strong>.<br/>
          Cuando alguien sume <code>+1</code> o una fracción en <strong>Qué tenemos</strong>, acá aparece quién puso cada cosa 🍾.
        </div>`;
        return;
      }
      box.innerHTML = `
        <p class="section-lead" style="margin:0 0 12px;">
          Cosas que cada integrante ya puso en <strong>Qué tenemos</strong> (desde sus casas o al comprar):
        </p>
        ${barAdded.map((act) => {
          const m = members.find((x) => x.id === act.memberId);
          const name = m ? m.name : act.memberName;
          const petId = m ? m.petId : (act.petId || 'terma');
          const ing = getIngredientById(act.ingId, ev);
          const unitLbl = ing && ing.unit === 'ml' ? (act.delta === 1 ? 'botella' : 'botellas') : 'u.';
          const totalNow = getTotalBottles(act.ingId, ev);
          return `
            <div class="shopping-item">
              ${ART.renderPet(petId, ev.theme, 38)}
              <div class="shop-info">
                <div class="shop-title">
                  <strong>${escHtml(name)}</strong> sumó ${escHtml(formatFraction(act.delta))} ${unitLbl} de <strong>${escHtml(act.ingName)}</strong>
                </div>
                <div class="shop-sub">
                  Stock actual en Qué tenemos: ${escHtml(formatFraction(totalNow))} ${unitLbl}
                </div>
              </div>
              <button type="button" class="btn btn-outline btn-sm" style="color:var(--missing-color);" data-del-bar-act="${escHtml(act.id)}" title="Quitar del registro">✕</button>
            </div>
          `;
        }).join('')}
      `;
      return;
    }

    if (ui.shopFilter === 'by_member') {
      box.innerHTML = `
        <div class="framed-paper" style="padding:14px; margin-bottom:14px;">
          <form id="formAddMember" style="display:flex; gap:8px; flex-wrap:wrap;">
            <input type="text" id="newMemberName" class="input-text" style="flex:1.5; min-width:140px;" placeholder="Sumar familiar (ej: Tía Ana, Papá...)" required />
            <select id="newMemberPet" class="input-select" style="flex:1; min-width:130px;">
              ${DATA.MANADA_PETS.map((p) => `<option value="${p.id}">Mascota: ${p.name}</option>`).join('')}
            </select>
            <button type="submit" class="btn btn-primary">＋ Sumar</button>
          </form>
        </div>
        ${members.length === 0
          ? `<div class="empty-state">Todavía no hay integrantes cargados. Sumá a tu familia arriba o elegí tu perfil.</div>`
          : `<div class="member-cards-grid">
              ${members.map((m) => {
                const items = list.filter((i) => i.assignedTo === m.id);
                const addedItems = list.filter((i) => i.addedById === m.id || (!i.addedById && i.addedByName && i.addedByName.toLowerCase() === m.name.toLowerCase()));
                const myBarActs = barAdded.filter((a) => a.memberId === m.id);
                const isMe = myId && myId === m.id;
                return `
                  <div class="member-card ${isMe ? 'is-me' : ''}">
                    <div class="member-head">
                      ${ART.renderPet(m.petId, ev.theme, 58)}
                      <div style="flex:1; min-width:0;">
                        <strong style="color:var(--ink-primary);">${escHtml(m.name)} ${isMe ? '<span class="recipe-tag">Sos vos</span>' : ''}</strong>
                        <div class="helper-note">${items.length === 0 ? 'Nada por comprar asignado' : `${items.filter((x) => x.bought).length}/${items.length} comprados`}</div>
                      </div>
                      <button type="button" class="btn btn-outline btn-sm" data-copy-member="${escHtml(m.id)}" title="Copiar su lista">📋</button>
                    </div>
                    ${myBarActs.length > 0
                      ? `<div class="helper-note" style="background:var(--ok-bg); color:var(--ok-color); padding:7px 9px; border-radius:9px; font-weight:600;">
                          🍾 <strong>Puso en Qué tenemos:</strong> ${escHtml(myBarActs.map((a) => `${a.ingName} (${formatFraction(a.delta)})`).join(', '))}
                        </div>`
                      : ''}
                    ${items.length === 0
                      ? `<div class="helper-note">Sin cosas por comprar asignadas todavía.</div>`
                      : `<ul class="ing-checklist">
                          ${items.map((it) => `
                            <li class="${it.bought ? 'ing-have' : ''}">
                              <label style="display:flex; align-items:center; gap:8px; cursor:pointer; ${it.bought ? 'text-decoration:line-through; opacity:0.65;' : ''}">
                                <input type="checkbox" class="shop-check" style="width:20px; height:20px;" data-shop-toggle="${escHtml(it.id)}" ${it.bought ? 'checked' : ''} />
                                <span><strong>${escHtml(it.name)}</strong> <small>(${escHtml(it.qtyText || '1 u.')})</small></span>
                              </label>
                            </li>
                          `).join('')}
                        </ul>`}
                    ${addedItems.length > 0
                      ? `<div class="helper-note" style="margin-top:4px; padding-top:6px; border-top:1px dashed var(--paper-border);">
                          📝 <strong>Pidió en lista de compras:</strong> ${escHtml(addedItems.map((a) => a.name).join(', '))}
                        </div>`
                      : ''}
                  </div>
                `;
              }).join('')}
            </div>`}
      `;
      return;
    }

    let visible = list;
    if (ui.shopFilter === 'mine') visible = myId ? list.filter((i) => i.assignedTo === myId) : [];
    if (ui.shopFilter === 'unassigned') visible = list.filter((i) => !i.assignedTo);

    if (visible.length === 0) {
      box.innerHTML = `<div class="empty-state">
        ${ui.shopFilter === 'mine'
          ? 'Todavía no te anotaste nada para llevar. Mirá en <strong>Todos</strong> y tocá <strong>"Lo llevo yo"</strong>.'
          : 'No hay nada pendiente acá. Sumá ítems arriba o usá el botón <strong>🧮 Calcular por tragos y personas</strong>.'}
      </div>`;
      return;
    }

    box.innerHTML = `
      <div style="display:flex; justify-content:flex-end; margin-bottom:10px;">
        <button type="button" class="btn btn-outline btn-sm" id="btnCopyShopAll">📋 Copiar lista para WhatsApp</button>
      </div>
      ${visible.map((item) => {
        const assignedMember = members.find((m) => m.id === item.assignedTo);
        const addedByMember = item.addedById ? members.find((m) => m.id === item.addedById) : null;
        const addedByLabel = addedByMember ? addedByMember.name : item.addedByName;
        const isMine = myId && item.assignedTo === myId;
        return `
          <div class="shopping-item ${item.bought ? 'bought' : ''}">
            <input type="checkbox" class="shop-check" data-shop-toggle="${escHtml(item.id)}" ${item.bought ? 'checked' : ''} aria-label="Comprado" />
            <div class="shop-info">
              <div class="shop-title">${escHtml(item.name)}</div>
              <div class="shop-sub">
                ${escHtml(item.qtyText || '1 unidad')}${addedByLabel ? ` · <span>Agregó: <strong>${escHtml(addedByLabel)}</strong></span>` : ''}
              </div>
            </div>
            <div class="shop-assign-wrap">
              ${assignedMember ? ART.renderPet(assignedMember.petId, ev.theme, 28) : ''}
              ${!isMine
                ? `<button type="button" class="btn btn-primary btn-sm" data-shop-claim="${escHtml(item.id)}">Lo llevo yo</button>`
                : `<span class="avail-status-badge ready">✓ Lo llevás vos</span>`}
              <select class="assign-select" data-shop-assign="${escHtml(item.id)}" aria-label="Asignar a">
                <option value="">Sin asignar</option>
                ${members.map((m) => `<option value="${escHtml(m.id)}" ${item.assignedTo === m.id ? 'selected' : ''}>${escHtml(m.name)}</option>`).join('')}
              </select>
              <button type="button" class="btn btn-outline btn-sm" style="color:var(--missing-color);" data-shop-del="${escHtml(item.id)}" aria-label="Quitar">✕</button>
            </div>
          </div>
        `;
      }).join('')}
    `;
  }

  /* ========================================================================
     CAPA 2 MODAL: CALCULADOR DE COMPRAS POR TRAGOS Y PERSONAS
     ======================================================================== */
  function calculatePlanNeeds() {
    const ev = getActiveEvent();
    const totals = {};
    Object.entries(ev.plan || {}).forEach(([recipeId, servings]) => {
      if (servings <= 0) return;
      const r = getRecipeById(recipeId, ev);
      if (!r) return;
      r.ingredients.forEach((req) => {
        if (req.optional) return;
        totals[req.id] = (totals[req.id] || 0) + req.amount * servings;
      });
    });
    return Object.entries(totals).map(([ingId, needed]) => {
      const ing = getIngredientById(ingId, ev);
      if (!ing) return null;
      const have = getAvailableAmount(ingId, ev);
      const deficit = Math.max(0, needed - have);
      return { ing, needed, have, deficit, packsToBuy: deficit > 0 ? Math.ceil(deficit / ing.bottleSize) : 0 };
    }).filter(Boolean).sort((a, b) => b.packsToBuy - a.packsToBuy);
  }

  function renderPlannerModal() {
    const ev = getActiveEvent();
    const needs = calculatePlanNeeds();
    const toBuy = needs.filter((n) => n.packsToBuy > 0);
    const totalServings = Object.values(ev.plan || {}).reduce((a, b) => a + (b || 0), 0);

    document.getElementById('plannerBody').innerHTML = `
      <div class="plan-row" style="background:var(--paper-bg); margin-bottom:12px;">
        <div>
          <strong>👥 ¿Cuántas personas son?</strong>
          <div class="helper-note">Calculá ~2 o 3 vasos por persona (${(ev.planPeople || 8) * 2}–${(ev.planPeople || 8) * 3} vasos).</div>
        </div>
        <div class="plan-controls" style="width:auto;">
          <button type="button" class="stepper-btn" id="btnPeopleMinus">−</button>
          <strong style="min-width:38px; text-align:center;">${ev.planPeople || 8}</strong>
          <button type="button" class="stepper-btn" id="btnPeoplePlus">＋</button>
        </div>
      </div>

      ${needs.length > 0 ? `
        <div class="scaled-measures-box" style="margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
            <strong>Llevás ${totalServings} vasos · ${toBuy.length} faltantes para comprar</strong>
            ${toBuy.length > 0
              ? `<button type="button" class="btn btn-accent btn-sm" id="btnPushPlanToShop">＋ Pasar faltantes a Compras</button>`
              : `<span class="avail-status-badge ready">✅ ¡Ya tenés todo!</span>`}
          </div>
          <ul class="ing-checklist">
            ${needs.map((n) => `
              <li class="${n.packsToBuy === 0 ? 'ing-have' : 'ing-missing'}">
                <span>${n.packsToBuy === 0 ? '✓' : '🛒'} <strong>${escHtml(n.ing.name)}</strong></span>
                <span class="ing-qty-pill">${n.packsToBuy === 0 ? 'Cubierto en barra' : `Comprar ${n.packsToBuy} × ${escHtml(n.ing.packLabel)}`}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      ` : ''}

      <div style="max-height:42vh; overflow-y:auto;">
        ${getAllRecipes(ev).map((r) => {
          const count = Number(ev.plan[r.id]) || 0;
          return `
            <div class="plan-row" style="${count > 0 ? 'border-color:var(--ink-primary);' : ''}">
              <div style="display:flex; align-items:center; gap:8px;">
                ${ART.renderDrinkArt(r.art, 38)}
                <div>
                  <strong style="font-size:0.9rem;">${escHtml(r.name)}</strong>
                  <div class="helper-note" style="margin:0;">${count > 0 ? `${count} vasos` : r.category}</div>
                </div>
              </div>
              <div class="plan-controls" style="width:auto;">
                <button type="button" class="stepper-btn" data-plan-delta="${escHtml(r.id)}" data-delta="-1">−1</button>
                <strong style="min-width:26px; text-align:center;">${count}</strong>
                <button type="button" class="stepper-btn" data-plan-delta="${escHtml(r.id)}" data-delta="1">＋1</button>
                <button type="button" class="btn btn-outline btn-sm" data-plan-delta="${escHtml(r.id)}" data-delta="6">+Jarra x6</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  /* ========================================================================
     MODALES DE PERFIL, FIESTAS, INVITAR, AJUSTES, AGREGAR
     ======================================================================== */
  function openModal(id) { document.getElementById(id).classList.add('open'); }
  function closeModal(id) { document.getElementById(id).classList.remove('open'); }

  function openProfileModal() {
    const ev = getActiveEvent();
    const themeId = ev ? ev.theme : 'navidad';
    if (state.currentUser) {
      document.getElementById('profileNameInput').value = state.currentUser.name;
      ui.selectedProfilePet = state.currentUser.petId;
    }
    document.getElementById('profilePetGrid').innerHTML = DATA.MANADA_PETS.map((p) => `
      <button type="button" class="pet-card selectable ${ui.selectedProfilePet === p.id ? 'selected' : ''}" data-pick-pet="${p.id}">
        ${ART.renderPet(p.id, themeId, 62)}
        <span class="pet-name" style="font-size:1.15rem;">${p.name}</span>
      </button>
    `).join('');

    const members = (ev && ev.members) || [];
    document.getElementById('existingMembersPickWrap').innerHTML = members.length > 0
      ? `<div class="form-label">O tocá tu nombre si ya estás en la fiesta:</div>
         <div style="display:flex; gap:6px; flex-wrap:wrap;">
           ${members.map((m) => `
             <button type="button" class="profile-chip" data-quick-login="${escHtml(m.id)}">
               <span class="mini-pet">${ART.renderPet(m.petId, themeId, 26)}</span>
               <span>${escHtml(m.name)}</span>
             </button>
           `).join('')}
         </div>`
      : '';
    openModal('modalProfile');
  }

  function openNewEventModal() {
    document.getElementById('newEventTheme').innerHTML = Object.values(DATA.THEMES)
      .map((t) => `<option value="${t.id}">${t.emoji} ${t.label} — ${t.petOutfitDesc}</option>`)
      .join('');
    document.getElementById('newEventName').value = '';
    document.getElementById('newEventCode').value = '';
    openModal('modalNewEvent');
  }

  function openJoinCodeModal() {
    document.getElementById('joinCodeInput').value = '';
    document.getElementById('joinCodeHint').textContent = STORAGE.isCloudEnabled()
      ? '🟢 Conectado en vivo: buscá cualquier código que haya creado tu familia.'
      : '💡 Cuando conectemos Supabase en vivo, cualquier familiar podrá buscar tu código desde su celular.';
    openModal('modalJoinCode');
  }

  async function openShareModal() {
    const ev = getActiveEvent();
    document.getElementById('shareCodeBig').textContent = ev.code;
    const url = await STORAGE.buildShareUrl(ev);
    document.getElementById('shareLinkField').value = url;

    const live = STORAGE.isCloudEnabled();
    document.getElementById('shareDescText').textContent = live
      ? `Quien entre con este link o código se une EN VIVO a "${ev.name}" para ver qué botellas hay y aportar las suyas.`
      : `Mandá este link por WhatsApp para compartir "${ev.name}" con tu familia.`;

    const waMsg = encodeURIComponent(`¡Hola familia! 🥂 Unite a "${ev.name}" para ver qué botellas tenemos y anotar qué traés (Código: ${ev.code}):\n${url}`);
    document.getElementById('btnShareWhatsApp').href = `https://wa.me/?text=${waMsg}`;
    openModal('modalShare');
  }

  function openSettingsModal() {
    const ev = getActiveEvent();
    if (!ev) return;
    const amAdmin = isEventAdmin(ev);

    const renameSec = document.getElementById('adminRenameSection');
    renameSec.hidden = !amAdmin;
    if (amAdmin) {
      document.getElementById('editEventNameInput').value = ev.name;
    }

    document.getElementById('btnDeleteCurrentEvent').hidden = !amAdmin;

    document.getElementById('settingsThemeRow').innerHTML = Object.values(DATA.THEMES).map((t) => `
      <button type="button" class="theme-chip ${t.id === ev.theme ? 'active' : ''}" data-set-theme="${t.id}">
        <span>${t.emoji}</span> ${t.label}
      </button>
    `).join('');
    openModal('modalSettings');
  }

  function openAddRecipeModal() {
    document.getElementById('newRecipeCategory').innerHTML = DATA.RECIPE_CATEGORIES
      .map((c) => `<option value="${escHtml(c)}">${escHtml(c)}</option>`).join('');
    document.getElementById('recipeArtPicker').innerHTML = ART.DRINK_ART_CATALOG.map((a) => `
      <button type="button" class="art-pick-option ${ui.selectedRecipeArt === a.id ? 'selected' : ''}" data-pick-recipe-art="${a.id}">
        ${ART.renderDrinkArt(a.id, 40)}
        <span>${escHtml(a.label)}</span>
      </button>
    `).join('');
    const list = document.getElementById('newRecipeIngsList');
    list.innerHTML = '';
    addRecipeIngRow();
    addRecipeIngRow();
    document.getElementById('newRecipeName').value = '';
    document.getElementById('newRecipeNote').value = '';
    document.getElementById('newRecipeSteps').value = '';
    openModal('modalAddRecipe');
  }

  function addRecipeIngRow() {
    const list = document.getElementById('newRecipeIngsList');
    const row = document.createElement('div');
    row.className = 'inline-ing-row';
    row.innerHTML = `
      <select class="input-select r-ing-id" style="min-height:38px; padding:6px;">
        ${getAllIngredients().map((i) => `<option value="${escHtml(i.id)}">${escHtml(i.name)}</option>`).join('')}
      </select>
      <input type="number" class="input-text r-ing-amt" style="min-height:38px; padding:6px;" value="50" min="0.25" step="any" required />
      <select class="input-select r-ing-unit" style="min-height:38px; padding:6px;">
        <option value="ml">ml</option>
        <option value="g">g</option>
        <option value="u">u.</option>
        <option value="hojas">hojas</option>
        <option value="cditas">cditas</option>
        <option value="porc">porc</option>
      </select>
      <button type="button" class="btn btn-outline btn-sm" style="min-height:38px;" onclick="this.parentElement.remove()">✕</button>
    `;
    list.appendChild(row);
  }

  function openAddBottleModal() {
    document.getElementById('bottleArtPicker').innerHTML = ART.BOTTLE_ART_CATALOG.map((b) => `
      <button type="button" class="art-pick-option ${ui.selectedBottleArt === b.id ? 'selected' : ''}" data-pick-bottle-art="${b.id}">
        ${ART.renderBottleArt(b.id, 0.85, 36)}
        <span style="text-align:center;">${escHtml(b.label.split('(')[0].trim())}</span>
      </button>
    `).join('');
    document.getElementById('newBottleName').value = '';
    document.getElementById('newBottleSize').value = '750';
    openModal('modalAddBottle');
  }

  /* ========================================================================
     EVENT LISTENERS
     ======================================================================== */
  function bindEvents() {
    document.querySelectorAll('.nav-tab').forEach((btn) =>
      btn.addEventListener('click', () => switchTab(btn.dataset.tab))
    );
    document.querySelectorAll('[data-close-modal]').forEach((btn) =>
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal))
    );
    document.querySelectorAll('.modal-backdrop').forEach((bg) =>
      bg.addEventListener('click', (e) => { if (e.target === bg) bg.classList.remove('open'); })
    );

    document.getElementById('btnBackHome').addEventListener('click', openHomeView);
    document.getElementById('btnOpenProfile').addEventListener('click', openProfileModal);
    document.getElementById('btnOpenNewEvent').addEventListener('click', openNewEventModal);
    document.getElementById('btnOpenJoinCode').addEventListener('click', openJoinCodeModal);
    document.getElementById('btnShareLink').addEventListener('click', openShareModal);
    document.getElementById('btnOpenSettings').addEventListener('click', openSettingsModal);
    document.getElementById('btnOpenMembers').addEventListener('click', () => {
      renderMembersModal();
      openModal('modalMembers');
    });
    document.getElementById('btnLeaveCurrentEvent').addEventListener('click', async () => {
      const ev = getActiveEvent();
      if (ev) await leaveEventByCode(ev.code);
    });
    document.getElementById('btnDeleteCurrentEvent').addEventListener('click', async () => {
      const ev = getActiveEvent();
      if (ev) await deleteEventByCode(ev.code);
    });
    document.getElementById('btnAddBottle').addEventListener('click', openAddBottleModal);
    document.getElementById('btnAddRecipe').addEventListener('click', openAddRecipeModal);
    document.getElementById('btnAddRecipeIngRow').addEventListener('click', addRecipeIngRow);
    document.getElementById('btnGoTragos').addEventListener('click', () => switchTab('tragos'));
    document.getElementById('btnOpenPlanner').addEventListener('click', () => {
      renderPlannerModal();
      openModal('modalPlanner');
    });

    document.getElementById('btnQuickBasics').addEventListener('click', () => {
      ['hielo', 'azucar', 'limon', 'soda'].forEach((id) => {
        if (getTotalBottles(id) < 1) updateInventory(id, 1);
      });
      showToast('🧊 Sumamos hielo, azúcar, limones y soda a Qué tenemos');
    });

    document.getElementById('barSearchInput').addEventListener('input', (e) => {
      ui.barSearch = e.target.value;
      renderBarra();
    });
    document.getElementById('recipeSearchInput').addEventListener('input', (e) => {
      ui.recipeSearch = e.target.value;
      renderTragos();
    });

    document.getElementById('barCategoryPills').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-barcat]');
      if (!btn) return;
      ui.barCategory = btn.dataset.barcat;
      document.querySelectorAll('#barCategoryPills .filter-pill').forEach((p) => p.classList.toggle('active', p === btn));
      renderBarra();
    });

    document.getElementById('shopFilterPills').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-shopfilter]');
      if (!btn) return;
      ui.shopFilter = btn.dataset.shopfilter;
      renderCompras();
    });

    // Perfil
    document.getElementById('formProfile').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('profileNameInput').value.trim();
      if (!name) return;
      const ev = getActiveEvent();
      let member = ev && ev.members.find((m) => m.name.toLowerCase() === name.toLowerCase());
      if (member) {
        member.petId = ui.selectedProfilePet;
      } else {
        member = { id: STORAGE.uid('mem'), name, petId: ui.selectedProfilePet };
        if (ev) ev.members.push(member);
      }
      state.currentUser = { ...member };
      if (ev) ensureUserInEvent(ev, state.currentUser);
      persist(Boolean(ev));
      applyTheme();
      if (ui.view === 'event') renderActiveTab();
      else renderHome();
      closeModal('modalProfile');
      showToast(`¡Hola ${name}! 🐾`);
    });

    // Crear fiesta (quien la crea es el administrador)
    document.getElementById('formNewEvent').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('newEventName').value.trim();
      const theme = document.getElementById('newEventTheme').value;
      const customCode = document.getElementById('newEventCode').value.trim();
      if (!name) return;
      const adminId = state.currentUser ? state.currentUser.id : '_pending_creator';
      const newEv = STORAGE.createEmptyEvent(name, theme, customCode, adminId);
      if (state.currentUser) newEv.members.push({ ...state.currentUser });
      state.events.unshift(newEv);
      closeModal('modalNewEvent');
      await enterEvent(newEv.code, 'barra');
      showToast(`🎉 ¡Fiesta "${name}" creada! Sos el admin 👑 (Código: ${newEv.code})`);
    });

    // Cambiar nombre de la fiesta (solo admin)
    document.getElementById('formRenameEvent').addEventListener('submit', (e) => {
      e.preventDefault();
      const ev = getActiveEvent();
      if (!ev || !isEventAdmin(ev)) {
        showToast('Solo el administrador puede cambiar el nombre');
        return;
      }
      const nextName = document.getElementById('editEventNameInput').value.trim();
      if (!nextName) return;
      ev.name = nextName;
      persist(true);
      applyTheme();
      closeModal('modalSettings');
      showToast(`✏️ Nombre actualizado a "${nextName}"`);
    });

    // Unirse con código
    document.getElementById('formJoinCode').addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = STORAGE.normalizeCode(document.getElementById('joinCodeInput').value);
      if (!code) return;

      // 1. Si ya la tenemos local, abrirla
      const localEv = state.events.find((x) => x.code === code);
      if (localEv && !STORAGE.isCloudEnabled()) {
        closeModal('modalJoinCode');
        await enterEvent(localEv.code, 'barra');
        showToast(`🎉 Abriste "${localEv.name}"`);
        return;
      }

      // 2. Buscar en Supabase en vivo
      if (STORAGE.isCloudEnabled()) {
        showToast('🔍 Buscando fiesta...');
        const remoteEv = await STORAGE.fetchEventCloud(code);
        if (remoteEv) {
          const idx = state.events.findIndex((x) => x.code === remoteEv.code);
          if (idx >= 0) state.events[idx] = remoteEv;
          else state.events.unshift(remoteEv);
          closeModal('modalJoinCode');
          await enterEvent(remoteEv.code, 'barra');
          showToast(`🎉 ¡Te uniste a "${remoteEv.name}"!`);
          if (!state.currentUser) openProfileModal();
          return;
        }
        showToast(`No encontramos ninguna fiesta con código "${code}"`);
      } else {
        showToast('Todavía no está conectada la nube en vivo para buscar códigos remotos');
      }
    });

    // Selector de ingredientes en Compras (mostrar input libre solo si elige "Otro ítem")
    document.getElementById('newShopIngSelect').addEventListener('change', (e) => {
      const customInp = document.getElementById('newShopCustomName');
      const isCustom = e.target.value === '__custom__';
      customInp.hidden = !isCustom;
      customInp.required = isCustom;
      if (isCustom) customInp.focus();
    });

    // Agregar ítem a Compras usando las mismas opciones de "Qué tenemos" (o libre)
    document.getElementById('formAddShopItem').addEventListener('submit', (e) => {
      e.preventDefault();
      const selVal = document.getElementById('newShopIngSelect').value;
      const packs = Math.max(1, parseInt(document.getElementById('newShopPacks').value, 10) || 1);
      if (!selVal) return;

      let ingId = null;
      let name = '';
      let qtyText = '';

      if (selVal === '__custom__') {
        name = document.getElementById('newShopCustomName').value.trim();
        if (!name) return;
        qtyText = `${packs} unidad${packs === 1 ? '' : 'es'}`;
      } else {
        const ing = getIngredientById(selVal);
        if (!ing) return;
        ingId = ing.id;
        name = ing.name;
        qtyText = `${packs} × ${ing.packLabel}`;
      }

      addItemToShoppingList({ ingId, name, qtyText, packs });
      document.getElementById('newShopIngSelect').value = '';
      document.getElementById('newShopCustomName').value = '';
      document.getElementById('newShopCustomName').hidden = true;
      document.getElementById('newShopCustomName').required = false;
      document.getElementById('newShopPacks').value = '1';
      persist(true);
      renderCompras();
      updateNavBadges();
      showToast(`🛒 Agregado: ${name} (${packs})`);
    });

    // Agregar trago custom
    document.getElementById('formAddRecipe').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('newRecipeName').value.trim();
      const category = document.getElementById('newRecipeCategory').value;
      const note = document.getElementById('newRecipeNote').value.trim() || 'Receta de la familia.';
      const rawSteps = document.getElementById('newRecipeSteps').value.split('\n').map((s) => s.trim()).filter(Boolean);
      const ingredients = Array.from(document.querySelectorAll('#newRecipeIngsList .inline-ing-row')).map((row) => ({
        id: row.querySelector('.r-ing-id').value,
        amount: Math.max(0.25, parseFloat(row.querySelector('.r-ing-amt').value) || 50),
        unit: row.querySelector('.r-ing-unit').value
      }));
      if (!name || ingredients.length === 0) return;
      const steps = rawSteps.length ? rawSteps : ['Hielo en el vaso o jarra.', 'Sumar los ingredientes y revolver suave.'];
      getActiveEvent().customRecipes.push({
        id: STORAGE.uid('rec'),
        name,
        category,
        fromPdf: false,
        isCustom: true,
        art: ui.selectedRecipeArt,
        note,
        ingredients,
        stepsGlass: steps,
        stepsPitcher: steps
      });
      persist(true);
      closeModal('modalAddRecipe');
      renderTragos();
      updateNavBadges();
      showToast(`🍸 Receta "${name}" guardada`);
    });

    // Agregar botella custom
    document.getElementById('formAddBottle').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('newBottleName').value.trim();
      const category = document.getElementById('newBottleCategory').value;
      const bottleSize = Math.max(1, parseFloat(document.getElementById('newBottleSize').value) || 750);
      const unit = document.getElementById('newBottleUnit').value;
      if (!name) return;
      const packLabel = unit === 'ml'
        ? (bottleSize >= 1000 ? `botella ${(bottleSize / 1000).toFixed(2).replace(/\.?0+$/, '')} L` : `botella ${bottleSize} ml`)
        : `${bottleSize} ${unit}`;
      const newIng = { id: STORAGE.uid('ing'), name, category, unit, bottleSize, packLabel, icon: ui.selectedBottleArt, isCustom: true };
      getActiveEvent().customIngredients.push(newIng);
      updateInventory(newIng.id, 1);
      closeModal('modalAddBottle');
      showToast(`🍾 Agregamos "${name}" a Qué tenemos`);
    });

    // Copiar link
    document.getElementById('btnCopyShareLink').addEventListener('click', async () => {
      const f = document.getElementById('shareLinkField');
      try { await navigator.clipboard.writeText(f.value); } catch { f.select(); document.execCommand('copy'); }
      showToast('🔗 ¡Link copiado! Pegalo en WhatsApp.');
    });

    // Borrar datos con confirmación
    document.getElementById('btnConfirmClearCurrent').addEventListener('click', () => {
      const ev = getActiveEvent();
      if (!confirm(`⚠️ ¿Seguro/a que querés vaciar permanentemente las botellas y compras de "${ev.name}"?`)) return;
      ev.inventory = {};
      ev.barActivity = [];
      ev.plan = {};
      ev.shoppingList = [];
      persist(true);
      closeModal('modalSettings');
      renderActiveTab();
      showToast(`🧹 Vaciamos "${ev.name}"`);
    });

    document.getElementById('btnConfirmClearAll').addEventListener('click', () => {
      if (!confirm('⚠️ ¿Seguro/a que querés borrar PERMANENTEMENTE todo tu historial local en este dispositivo?')) return;
      STORAGE.clearAllStorage();
      state = STORAGE.createInitialState();
      persist(false);
      closeModal('modalSettings');
      openHomeView();
      showToast('🗑️ Historial borrado permanentemente');
    });

    // DELEGACIÓN DE CLICKS
    document.addEventListener('click', async (e) => {
      const t = e.target;

      // Borrar o salir de fiesta desde Home
      const delHome = t.closest('[data-del-home-event]');
      if (delHome) {
        e.stopPropagation();
        await deleteEventByCode(delHome.dataset.delHomeEvent);
        return;
      }
      const leaveHome = t.closest('[data-leave-home-event]');
      if (leaveHome) {
        e.stopPropagation();
        await leaveEventByCode(leaveHome.dataset.leaveHomeEvent);
        return;
      }

      // Sacar integrante (solo admin)
      const kickBtn = t.closest('[data-kick-member]');
      if (kickBtn) {
        await kickMemberFromEvent(kickBtn.dataset.kickMember);
        return;
      }

      // Invitar o salir desde modal Quiénes están
      if (t.closest('#btnInviteFromMembers')) {
        closeModal('modalMembers');
        openShareModal();
        return;
      }
      if (t.closest('#btnLeaveFromMembers')) {
        const ev = getActiveEvent();
        if (ev) await leaveEventByCode(ev.code);
        return;
      }

      // Entrar a una fiesta desde Home
      const openEv = t.closest('[data-open-event]');
      if (openEv) {
        await enterEvent(openEv.dataset.openEvent, 'barra');
        return;
      }

      // Cambiar tema en Ajustes
      const setTheme = t.closest('[data-set-theme]');
      if (setTheme) {
        getActiveEvent().theme = setTheme.dataset.setTheme;
        persist(true);
        applyTheme();
        openSettingsModal();
        renderActiveTab();
        showToast(`Tema cambiado a ${DATA.THEMES[getActiveEvent().theme].label}`);
        return;
      }

      // Controles de Qué tenemos (barra compartida: +1 / -1 + restos ¼ ½ ¾)
      const invWhole = t.closest('[data-inv-whole]');
      if (invWhole) {
        const id = invWhole.dataset.invWhole;
        const delta = parseInt(invWhole.dataset.delta, 10);
        const cur = getTotalBottles(id);
        updateInventory(id, delta < 0 && cur > 0 && cur < 1 ? 0 : Math.max(0, cur + delta));
        return;
      }
      const invFrac = t.closest('[data-inv-frac]');
      if (invFrac) {
        const id = invFrac.dataset.invFrac;
        const chosen = parseFloat(invFrac.dataset.frac);
        const cur = getTotalBottles(id);
        const whole = Math.floor(cur + 0.001);
        const curFrac = Math.round((cur - whole) * 4) / 4;
        updateInventory(id, whole + (Math.abs(curFrac - chosen) < 0.01 ? 0 : chosen));
        return;
      }
      const invSet = t.closest('[data-inv-set]');
      if (invSet) {
        updateInventory(invSet.dataset.invSet, parseFloat(invSet.dataset.val));
        return;
      }

      // Filtro categoría tragos
      const rcat = t.closest('[data-rcat]');
      if (rcat) {
        ui.recipeCategory = rcat.dataset.rcat;
        renderTragos();
        return;
      }

      // Pedir faltantes de un trago (detener propagación para no abrir modal del trago)
      const addMiss = t.closest('[data-add-missing-shop]');
      if (addMiss) {
        e.stopPropagation();
        const r = getRecipeById(addMiss.dataset.addMissingShop);
        if (!r) return;
        const evR = evaluateRecipeStock(r);
        let added = 0;
        evR.missingRequired.forEach((m) => {
          if (m.ing && addItemToShoppingList({ ingId: m.ing.id, name: m.ing.name, qtyText: `1 × ${m.ing.packLabel}`, packs: 1 })) added++;
        });
        persist(true);
        updateNavBadges();
        showToast(added > 0 ? `🛒 Mandamos ${added} faltante${added === 1 ? '' : 's'} a Compras` : '🛒 Ya estaban en Compras');
        return;
      }

      // Abrir Paso a Paso tocando tarjeta o botón de trago
      const openDrink = t.closest('[data-open-drink]');
      if (openDrink) {
        openDrinkDetail(openDrink.dataset.openDrink);
        return;
      }

      // Dentro del modal Paso a Paso
      const dVessel = t.closest('[data-detail-vessel]');
      if (dVessel) {
        ui.detail.vesselId = dVessel.dataset.detailVessel;
        renderDrinkDetailModal();
        return;
      }
      if (t.closest('#btnDetailQtyMinus')) {
        ui.detail.qty = Math.max(1, ui.detail.qty - 1);
        renderDrinkDetailModal();
        return;
      }
      if (t.closest('#btnDetailQtyPlus')) {
        ui.detail.qty = Math.min(20, ui.detail.qty + 1);
        renderDrinkDetailModal();
        return;
      }
      const dStep = t.closest('[data-detail-step]');
      if (dStep) {
        const i = dStep.dataset.detailStep;
        ui.detail.checkedSteps[i] = !ui.detail.checkedSteps[i];
        renderDrinkDetailModal();
        return;
      }
      if (t.closest('#btnDetailDeduct')) {
        const recipe = getRecipeById(ui.detail.recipeId);
        const vessel = DATA.VESSELS.find((v) => v.id === ui.detail.vesselId) || DATA.VESSELS[1];
        if (recipe) {
          const factor = vessel.factor * ui.detail.qty;
          recipe.ingredients.forEach((req) => {
            const ing = getIngredientById(req.id);
            if (!ing) return;
            const cur = getTotalBottles(req.id);
            if (cur > 0) {
              const used = (req.amount * factor) / ing.bottleSize;
              updateInventory(req.id, Math.max(0, cur - used), false);
            }
          });
          closeModal('modalDrinkDetail');
          renderTragos();
          showToast('🥂 ¡Salud! Descontamos lo usado de Qué tenemos.');
        }
        return;
      }

      // Compras: Lo llevo yo / quitar / copiar
      const claim = t.closest('[data-shop-claim]');
      if (claim) {
        if (!state.currentUser) {
          openProfileModal();
          showToast('Elegí tu nombre y mascota primero para anotarte 🐾');
          return;
        }
        const item = getActiveEvent().shoppingList.find((i) => i.id === claim.dataset.shopClaim);
        if (item) {
          item.assignedTo = state.currentUser.id;
          persist(true);
          renderCompras();
          showToast(`🐾 ¡Genial! Llevás "${item.name}"`);
        }
        return;
      }
      const delBarAct = t.closest('[data-del-bar-act]');
      if (delBarAct) {
        const ev = getActiveEvent();
        ev.barActivity = (ev.barActivity || []).filter((a) => a.id !== delBarAct.dataset.delBarAct);
        persist(true);
        renderCompras();
        return;
      }

      const delShop = t.closest('[data-shop-del]');
      if (delShop) {
        const ev = getActiveEvent();
        ev.shoppingList = ev.shoppingList.filter((i) => i.id !== delShop.dataset.shopDel);
        persist(true);
        renderCompras();
        updateNavBadges();
        return;
      }
      if (t.closest('#btnCopyShopAll')) {
        const ev = getActiveEvent();
        const lines = [`🛒 Compras — ${ev.name} (${ev.code})`];
        ev.shoppingList.forEach((it) => {
          const m = ev.members.find((x) => x.id === it.assignedTo);
          lines.push(`${it.bought ? '✅' : '⬜'} ${it.name} (${it.qtyText || '1 u.'}) — ${m ? m.name : 'Sin asignar'}`);
        });
        navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
        showToast('📋 Lista copiada para pegar en WhatsApp');
        return;
      }
      const copyMem = t.closest('[data-copy-member]');
      if (copyMem) {
        const ev = getActiveEvent();
        const m = ev.members.find((x) => x.id === copyMem.dataset.copyMember);
        if (m) {
          const items = ev.shoppingList.filter((i) => i.assignedTo === m.id);
          const txt = items.length
            ? `🐾 Lista de ${m.name} (${ev.name}):\n` + items.map((i) => `${i.bought ? '✅' : '⬜'} ${i.name} (${i.qtyText || '1 u.'})`).join('\n')
            : `${m.name} no tiene compras asignadas todavía.`;
          navigator.clipboard?.writeText(txt).catch(() => {});
          showToast(`📋 Lista de ${m.name} copiada`);
        }
        return;
      }

      // Calculador de compras modal
      if (t.closest('#btnPeopleMinus')) {
        const ev = getActiveEvent();
        ev.planPeople = Math.max(1, (ev.planPeople || 8) - 1);
        persist(true);
        renderPlannerModal();
        return;
      }
      if (t.closest('#btnPeoplePlus')) {
        const ev = getActiveEvent();
        ev.planPeople = Math.min(100, (ev.planPeople || 8) + 1);
        persist(true);
        renderPlannerModal();
        return;
      }
      const pDelta = t.closest('[data-plan-delta]');
      if (pDelta) {
        const ev = getActiveEvent();
        const id = pDelta.dataset.planDelta;
        const next = Math.max(0, (Number(ev.plan[id]) || 0) + parseInt(pDelta.dataset.delta, 10));
        if (next <= 0) delete ev.plan[id];
        else ev.plan[id] = next;
        persist(true);
        renderPlannerModal();
        return;
      }
      if (t.closest('#btnPushPlanToShop')) {
        const toBuy = calculatePlanNeeds().filter((n) => n.packsToBuy > 0);
        let added = 0;
        toBuy.forEach((n) => {
          if (addItemToShoppingList({
            ingId: n.ing.id,
            name: n.ing.name,
            packs: n.packsToBuy,
            qtyText: `${n.packsToBuy} × ${n.ing.packLabel}`
          })) added++;
        });
        persist(true);
        closeModal('modalPlanner');
        renderCompras();
        updateNavBadges();
        showToast(`🛒 ¡Listo! Sumamos ${added} faltantes a Compras`);
        return;
      }

      // Selectores de modales (mascota, arte receta, arte botella, login rápido)
      const pickPet = t.closest('[data-pick-pet]');
      if (pickPet) {
        ui.selectedProfilePet = pickPet.dataset.pickPet;
        document.querySelectorAll('#profilePetGrid [data-pick-pet]').forEach((b) =>
          b.classList.toggle('selected', b.dataset.pickPet === ui.selectedProfilePet)
        );
        return;
      }
      const quickLogin = t.closest('[data-quick-login]');
      if (quickLogin) {
        const m = getActiveEvent().members.find((x) => x.id === quickLogin.dataset.quickLogin);
        if (m) {
          state.currentUser = { ...m };
          ensureUserInEvent(getActiveEvent(), state.currentUser);
          persist(true);
          applyTheme();
          if (ui.view === 'event') renderActiveTab();
          closeModal('modalProfile');
          showToast(`¡Hola de nuevo, ${m.name}! 🥂`);
        }
        return;
      }
      const pickR = t.closest('[data-pick-recipe-art]');
      if (pickR) {
        ui.selectedRecipeArt = pickR.dataset.pickRecipeArt;
        document.querySelectorAll('#recipeArtPicker [data-pick-recipe-art]').forEach((b) =>
          b.classList.toggle('selected', b.dataset.pickRecipeArt === ui.selectedRecipeArt)
        );
        return;
      }
      const pickB = t.closest('[data-pick-bottle-art]');
      if (pickB) {
        ui.selectedBottleArt = pickB.dataset.pickBottleArt;
        document.querySelectorAll('#bottleArtPicker [data-pick-bottle-art]').forEach((b) =>
          b.classList.toggle('selected', b.dataset.pickBottleArt === ui.selectedBottleArt)
        );
      }
    });

    document.addEventListener('change', (e) => {
      const toggle = e.target.closest('[data-shop-toggle]');
      if (toggle) {
        const ev = getActiveEvent();
        const item = ev.shoppingList.find((i) => i.id === toggle.dataset.shopToggle);
        if (item) {
          const nowBought = toggle.checked;
          item.bought = nowBought;

          // Identificar el ingrediente de Qué tenemos (por ingId o coincidencia de nombre)
          let targetIngId = item.ingId || null;
          if (!targetIngId) {
            const match = getAllIngredients(ev).find(
              (ing) => ing.name.toLowerCase() === String(item.name || '').toLowerCase()
            );
            if (match) targetIngId = match.id;
          }

          if (targetIngId) {
            if (!ev.inventory) ev.inventory = {};
            const packs = Math.max(0.25, Number(item.packs) || 1);
            if (nowBought && !item.addedToBar) {
              const next = Math.round(((Number(ev.inventory[targetIngId]) || 0) + packs) * 4) / 4;
              ev.inventory[targetIngId] = next;
              item.addedToBar = packs;
              recordBarActivity(ev, targetIngId, packs);
              showToast(`✅ ¡Comprado! Sumamos +${formatFraction(packs)} ${item.name} a Qué tenemos`);
            } else if (!nowBought && item.addedToBar > 0) {
              const next = Math.max(0, Math.round(((Number(ev.inventory[targetIngId]) || 0) - item.addedToBar) * 4) / 4);
              if (next <= 0) delete ev.inventory[targetIngId];
              else ev.inventory[targetIngId] = next;
              recordBarActivity(ev, targetIngId, -item.addedToBar);
              item.addedToBar = 0;
              showToast(`↩️ Desmarcado y descontado de Qué tenemos`);
            }
          }

          persist(true);
          renderCompras();
          updateNavBadges();
        }
        return;
      }
      const assign = e.target.closest('[data-shop-assign]');
      if (assign) {
        const item = getActiveEvent().shoppingList.find((i) => i.id === assign.dataset.shopAssign);
        if (item) {
          item.assignedTo = assign.value || null;
          persist(true);
          renderCompras();
        }
      }
    });

    document.addEventListener('submit', (e) => {
      if (e.target.id === 'formAddMember') {
        e.preventDefault();
        const name = document.getElementById('newMemberName').value.trim();
        const petId = document.getElementById('newMemberPet').value;
        if (!name) return;
        const ev = getActiveEvent();
        if (!ev.members.some((m) => m.name.toLowerCase() === name.toLowerCase())) {
          ev.members.push({ id: STORAGE.uid('mem'), name, petId });
          persist(true);
          applyTheme();
          renderCompras();
          showToast(`🐾 Sumamos a ${name}`);
        }
      }
    });
  }

  /* ---------- ARRANQUE ---------- */
  async function init() {
    bindEvents();

    // 1. ¿Llegó por link de invitación en vivo (?fiesta=CODIGO)?
    const inviteCode = STORAGE.getInviteCodeFromUrl();
    if (inviteCode) {
      let ev = state.events.find((e) => e.code === inviteCode);
      if (STORAGE.isCloudEnabled()) {
        const remoteEv = await STORAGE.fetchEventCloud(inviteCode);
        if (remoteEv) {
          const idx = state.events.findIndex((e) => e.code === remoteEv.code);
          if (idx >= 0) state.events[idx] = remoteEv;
          else state.events.unshift(remoteEv);
          ev = remoteEv;
        }
      }
      if (ev) {
        await enterEvent(ev.code, 'barra');
        showToast(`🎉 ¡Te uniste a "${ev.name}"!`);
        if (!state.currentUser) setTimeout(() => openProfileModal(), 350);
        return;
      }
    }

    // 2. ¿Llegó por link compartido modo sin nube (#ev=...)?
    const hashEv = await STORAGE.parseEventFromHash();
    if (hashEv) {
      const idx = state.events.findIndex((e) => e.code === hashEv.code);
      if (idx >= 0) state.events[idx] = hashEv;
      else state.events.unshift(hashEv);
      await enterEvent(hashEv.code, 'barra');
      showToast(`🔗 ¡Abriste "${hashEv.name}"!`);
      if (!state.currentUser) setTimeout(() => openProfileModal(), 350);
      return;
    }

    // 3. Arranque normal: Capa 0 (Mis Fiestas)
    openHomeView();
    if (!state.currentUser) {
      setTimeout(() => openProfileModal(), 350);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
