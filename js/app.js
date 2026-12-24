/* ==========================================================================
   js/app.js — Lógica completa del Recetario de Tragos de La Manada
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.MANADA_DATA;
  const ART = window.MANADA_ART;
  const STORAGE = window.MANADA_STORAGE;

  /* ---------- ESTADO DE LA APP Y UI ---------- */
  let state = STORAGE.loadState();

  const ui = {
    activeTab: 'recetario',
    recipeSearch: '',
    recipeCategory: 'ALL',
    barSearch: '',
    barCategory: 'all',
    wizard: {
      step: 1,
      filterOnlyReady: false,
      recipeId: null,
      vesselId: 'vaso_largo',
      qty: 1,
      checkedSteps: {}
    },
    comprasSubtab: 'plan',
    selectedMemberFilter: 'ALL',
    selectedProfilePet: 'terma',
    selectedRecipeArt: 'gin_tonic',
    selectedBottleArt: 'bottle_clear'
  };

  /* ---------- HELPERS DE ESTADO ---------- */
  function getActiveEvent() {
    let ev = state.events.find((e) => e.id === state.activeEventId);
    if (!ev) {
      ev = state.events[0];
      state.activeEventId = ev.id;
    }
    return ev;
  }

  function getAllIngredients() {
    const ev = getActiveEvent();
    return [...DATA.DEFAULT_INGREDIENTS, ...(ev.customIngredients || [])];
  }

  function getIngredientById(id) {
    return getAllIngredients().find((i) => i.id === id);
  }

  function getAllRecipes() {
    const ev = getActiveEvent();
    return [...DATA.DEFAULT_RECIPES, ...(ev.customRecipes || [])];
  }

  function getRecipeById(id) {
    return getAllRecipes().find((r) => r.id === id);
  }

  function persist() {
    STORAGE.saveState(state);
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

  /* ---------- FORMATO DE FRACCIONES Y CANTIDADES ---------- */
  function formatFraction(val) {
    const num = Number(val) || 0;
    if (num <= 0) return '0';
    const whole = Math.floor(num);
    const rem = Math.round((num - whole) * 4);
    const fracMap = { 0: '', 1: '¼', 2: '½', 3: '¾', 4: '' };
    if (rem === 4) return String(whole + 1);
    if (whole === 0) return fracMap[rem] || num.toFixed(2);
    return rem === 0 ? String(whole) : `${whole} ${fracMap[rem]}`;
  }

  function getAvailableAmount(ingId) {
    const ev = getActiveEvent();
    const ing = getIngredientById(ingId);
    if (!ing) return 0;
    const bottles = Number(ev.inventory[ingId]) || 0;
    return bottles * ing.bottleSize;
  }

  function formatIngredientAmount(amount, unit) {
    if (unit === 'ml') {
      if (amount >= 1000) {
        const l = (amount / 1000).toFixed(amount % 1000 === 0 ? 0 : 2).replace(/\.?0+$/, '');
        return `${l} L`;
      }
      return `${Math.round(amount)} ml`;
    }
    if (unit === 'u') {
      const r = Math.round(amount * 4) / 4;
      return `${formatFraction(r)} u.`;
    }
    if (unit === 'hojas') {
      return `${Math.max(1, Math.round(amount))} hojas`;
    }
    if (unit === 'cditas') {
      const r = Math.round(amount * 2) / 2;
      return `${r} cdita${r === 1 ? '' : 's'}.`;
    }
    if (unit === 'porc') {
      return amount <= 1.2 ? 'a gusto' : `${Math.round(amount)} porc.`;
    }
    return `${Math.round(amount * 10) / 10} ${unit}`;
  }

  function formatRecipeLine(recipe, multiplier) {
    return recipe.ingredients.map((item) => {
      const ing = getIngredientById(item.id);
      const name = ing ? ing.name.toLowerCase() : item.id;
      if (multiplier === 1 && item.display) {
        return item.display;
      }
      const scaled = item.amount * multiplier;
      if (item.unit === 'porc' && item.id === 'hielo') return 'hielo';
      if (item.unit === 'ml') return `${Math.round(scaled)} ml ${name}`;
      if (item.unit === 'hojas') return `${Math.round(scaled)} hojas de ${name}`;
      if (item.unit === 'cditas') return `${Math.round(scaled * 2) / 2} cditas. de ${name}`;
      if (item.unit === 'u') return `${formatFraction(Math.round(scaled * 4) / 4)} ${name}`;
      return `${formatIngredientAmount(scaled, item.unit)} ${name}`;
    }).join(' · ');
  }

  /* ---------- ANÁLISIS DE STOCK POR RECETA ---------- */
  function evaluateRecipeStock(recipe) {
    const items = recipe.ingredients.map((req) => {
      const ing = getIngredientById(req.id);
      const avail = getAvailableAmount(req.id);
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

    const requiredItems = items.filter((x) => !x.optional);
    const missingRequired = requiredItems.filter((x) => !x.haveEnough);
    const canMake = missingRequired.length === 0;
    const maxServings = canMake
      ? Math.min(...requiredItems.map((x) => x.maxServings))
      : 0;

    return {
      recipe,
      items,
      missingRequired,
      missingCount: missingRequired.length,
      canMake,
      maxServings
    };
  }

  /* ---------- TEMA Y ENCABEZADO ---------- */
  function applyTheme() {
    const ev = getActiveEvent();
    const theme = DATA.THEMES[ev.theme] || DATA.THEMES.navidad;
    document.documentElement.setAttribute('data-theme', theme.id);

    document.getElementById('headerBrandTitle').textContent = theme.title;
    document.getElementById('headerEventEmoji').textContent = theme.emoji;
    document.getElementById('headerEventName').textContent = ev.name;

    document.getElementById('heroTitle').textContent = theme.title;
    document.getElementById('heroSubtitle').textContent = theme.subtitle;
    document.getElementById('heroTagline').textContent = theme.tagline;
    document.getElementById('heroCoverImg').src = theme.coverImg;
    document.getElementById('footerGreeting').textContent = theme.footerGreeting;

    const orn = ART.renderHeaderOrnament(theme.id);
    document.getElementById('heroOrnamentTop').innerHTML = orn;
    document.getElementById('heroOrnamentBottom').innerHTML = orn;
    document.getElementById('footerOrnamentTop').innerHTML = orn;
    document.getElementById('footerOrnamentBottom').innerHTML = orn;

    // Selector rápido de temas en portada
    const sw = document.getElementById('themeSwitcherRow');
    sw.innerHTML = Object.values(DATA.THEMES).map((t) => `
      <button type="button" class="theme-chip ${t.id === theme.id ? 'active' : ''}" data-set-theme="${t.id}">
        <span>${t.emoji}</span> ${t.label}
      </button>
    `).join('');

    // Cierre de la manada vestida según tema
    const manadaBox = document.getElementById('manadaFooterShowcase');
    manadaBox.innerHTML = DATA.MANADA_PETS.map((pet) => `
      <div class="pet-card">
        ${ART.renderPet(pet.id, theme.id, 84)}
        <div class="pet-name">${pet.name}</div>
      </div>
    `).join('');

    renderHeaderProfile();
  }

  function renderHeaderProfile() {
    const ev = getActiveEvent();
    const petEl = document.getElementById('headerUserPet');
    const nameEl = document.getElementById('headerUserName');
    if (state.currentUser) {
      petEl.innerHTML = ART.renderPet(state.currentUser.petId, ev.theme, 30);
      nameEl.textContent = state.currentUser.name;
    } else {
      petEl.innerHTML = ART.renderPet('terma', ev.theme, 30);
      nameEl.textContent = 'Elegí tu perfil';
    }
  }

  function updateNavBadges() {
    const ev = getActiveEvent();
    const bottlesWithStock = Object.values(ev.inventory || {}).filter((v) => v > 0).length;
    const readyCount = getAllRecipes().filter((r) => evaluateRecipeStock(r).canMake).length;
    const pendingShop = (ev.shoppingList || []).filter((i) => !i.bought).length;

    const pairs = [
      ['badgeBarraDesktop', 'badgeBarraMobile', bottlesWithStock],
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

    const statBottle = document.getElementById('statBottleCount');
    const statReady = document.getElementById('statReadyDrinks');
    if (statBottle) statBottle.textContent = bottlesWithStock;
    if (statReady) statReady.textContent = readyCount;
  }

  /* ---------- NAVEGACIÓN ENTRE PESTAÑAS ---------- */
  function switchTab(tabName) {
    ui.activeTab = tabName;
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${tabName}`);
    });
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    if (tabName === 'recetario') renderRecetario();
    if (tabName === 'barra') renderBarra();
    if (tabName === 'disponibles') renderDisponibles();
    if (tabName === 'preparar') renderWizard();
    if (tabName === 'compras') renderCompras();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ========================================================================
     PESTAÑA 1: RECETARIO
     ======================================================================== */
  function renderRecetario() {
    const allRecipes = getAllRecipes();
    const cats = Array.from(new Set([...DATA.RECIPE_CATEGORIES, ...allRecipes.map((r) => r.category)]));

    // Pills de categoría
    const pillsEl = document.getElementById('recipeCategoryPills');
    pillsEl.innerHTML = [
      `<button type="button" class="filter-pill ${ui.recipeCategory === 'ALL' ? 'active' : ''}" data-rcat="ALL">Todos (${allRecipes.length})</button>`,
      ...cats.map((c) => `<button type="button" class="filter-pill ${ui.recipeCategory === c ? 'active' : ''}" data-rcat="${escHtml(c)}">${escHtml(c)}</button>`)
    ].join('');

    const q = ui.recipeSearch.trim().toLowerCase();
    const filtered = allRecipes.filter((r) => {
      if (ui.recipeCategory !== 'ALL' && r.category !== ui.recipeCategory) return false;
      if (!q) return true;
      const ingNames = r.ingredients.map((i) => (getIngredientById(i.id)?.name || i.id).toLowerCase()).join(' ');
      return r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q) || ingNames.includes(q);
    });

    const container = document.getElementById('recipesContainer');
    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state">No encontramos tragos con "${escHtml(ui.recipeSearch)}". ¡Podés agregarlo con el botón "+ Agregar trago"!</div>`;
      return;
    }

    // Agrupar por categoría respetando el orden del PDF
    const groups = {};
    filtered.forEach((r) => {
      if (!groups[r.category]) groups[r.category] = [];
      groups[r.category].push(r);
    });

    container.innerHTML = Object.entries(groups).map(([cat, list]) => `
      <div class="section-divider"><span>[ ${escHtml(cat)} ]</span></div>
      <div class="recipes-grid">
        ${list.map((r) => {
          const evStock = evaluateRecipeStock(r);
          return `
          <article class="recipe-card">
            <div class="recipe-art">${ART.renderDrinkArt(r.art, 70)}</div>
            <div class="recipe-body">
              <div class="recipe-name-row">
                <h4 class="recipe-name">${escHtml(r.name)}</h4>
                ${evStock.canMake
                  ? `<span class="avail-status-badge ready">✓ Tenés todo</span>`
                  : `<span class="recipe-tag">${r.fromPdf ? 'Carta PDF' : 'Clásico AR'}</span>`}
              </div>
              <p class="recipe-measures"><strong>1 VASO</strong> ${escHtml(formatRecipeLine(r, 1))}</p>
              <p class="recipe-measures"><strong>JARRA x6</strong> ${escHtml(formatRecipeLine(r, 6))}</p>
              <p class="recipe-note">${escHtml(r.note)}</p>
              <div class="recipe-card-actions">
                <button type="button" class="btn btn-primary btn-sm" data-prep-recipe="${escHtml(r.id)}">🫗 Paso a paso</button>
                <button type="button" class="btn btn-outline btn-sm" data-plan-add="${escHtml(r.id)}">＋ Sumar al plan</button>
                ${r.isCustom ? `<button type="button" class="btn btn-outline btn-sm" style="color:var(--missing-color);" data-del-custom-recipe="${escHtml(r.id)}">✕</button>` : ''}
              </div>
            </div>
          </article>
        `;
        }).join('')}
      </div>
    `).join('');
  }

  /* ========================================================================
     PESTAÑA 2: MI BARRA (INVENTARIO CON FRACCIONES)
     ======================================================================== */
  function renderBarra() {
    const ev = getActiveEvent();
    const allIngs = getAllIngredients();
    const q = ui.barSearch.trim().toLowerCase();

    const filtered = allIngs.filter((ing) => {
      const qty = Number(ev.inventory[ing.id]) || 0;
      if (ui.barCategory === 'in_stock' && qty <= 0) return false;
      if (['alcohol', 'mixer', 'extra'].includes(ui.barCategory) && ing.category !== ui.barCategory) return false;
      if (q && !ing.name.toLowerCase().includes(q)) return false;
      return true;
    });

    const container = document.getElementById('inventoryContainer');
    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state">No hay botellas en esta vista. Tocá <strong>"+ Agregar botella / gaseosa"</strong> o cambiá el filtro.</div>`;
      updateNavBadges();
      return;
    }

    const catLabels = {
      alcohol: 'BOTELLAS DE ALCOHOL',
      mixer: 'GASEOSAS, JUGOS Y MIXERS',
      extra: 'HIELO, FRUTAS Y EXTRAS'
    };

    const groups = { alcohol: [], mixer: [], extra: [] };
    filtered.forEach((ing) => {
      (groups[ing.category] || groups.extra).push(ing);
    });

    container.innerHTML = Object.entries(groups)
      .filter(([, list]) => list.length > 0)
      .map(([cat, list]) => `
        <div class="section-divider"><span>[ ${catLabels[cat]} ]</span></div>
        <div class="inventory-grid">
          ${list.map((ing) => {
            const qty = Number(ev.inventory[ing.id]) || 0;
            const whole = Math.floor(qty + 0.001);
            const frac = Math.round((qty - whole) * 4) / 4; // 0, 0.25, 0.5, 0.75
            const totalUnits = qty * ing.bottleSize;
            const fillRatio = qty <= 0 ? 0 : Math.min(1, qty);
            const unitShort = ing.unit === 'ml' ? 'bot.' : 'u.';
            const readout = qty <= 0
              ? 'No tengo (0)'
              : `${formatFraction(qty)} ${unitShort} · ${formatIngredientAmount(totalUnits, ing.unit)}`;
            return `
            <div class="bottle-card ${qty > 0 ? 'has-stock' : ''}">
              <div class="bottle-top">
                <div class="bottle-art">${ART.renderBottleArt(ing.icon, fillRatio, 48)}</div>
                <div class="bottle-info">
                  <h4 class="bottle-name">${escHtml(ing.name)}</h4>
                  <div class="bottle-meta">1 = ${escHtml(ing.packLabel)}</div>
                  <div class="bottle-stock-readout">${escHtml(readout)}</div>
                </div>
              </div>
              <div class="bottle-controls">
                <div class="whole-stepper-row">
                  <button type="button" class="stepper-btn whole-btn" data-inv-whole="${escHtml(ing.id)}" data-delta="-1" aria-label="Restar 1 entera" ${whole <= 0 && frac <= 0 ? 'disabled' : ''}>−1</button>
                  <div class="whole-count-box">
                    <span class="whole-count-num">${formatFraction(qty)}</span>
                    <span class="whole-count-sub">${ing.unit === 'ml' ? (qty === 1 ? 'botella' : 'botellas') : 'unidades'}</span>
                  </div>
                  <button type="button" class="stepper-btn whole-btn whole-plus" data-inv-whole="${escHtml(ing.id)}" data-delta="1" aria-label="Sumar 1 entera">＋1</button>
                </div>
                <div class="fraction-extra-row">
                  <span class="frac-label">¿Empezada?</span>
                  <div class="fraction-presets">
                    ${[0.25, 0.5, 0.75].map((f) => {
                      const isOn = Math.abs(frac - f) < 0.01;
                      return `
                        <button type="button" class="frac-btn ${isOn ? 'active' : ''}" data-inv-frac="${escHtml(ing.id)}" data-frac="${f}" aria-pressed="${isOn}">
                          +${formatFraction(f)}
                        </button>
                      `;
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

    updateNavBadges();
  }

  function updateInventory(ingId, newVal) {
    const ev = getActiveEvent();
    const clean = Math.max(0, Math.round(newVal * 4) / 4);
    if (clean <= 0) {
      delete ev.inventory[ingId];
    } else {
      ev.inventory[ingId] = clean;
    }
    persist();
    renderBarra();
  }

  /* ========================================================================
     PESTAÑA 3: ¿QUÉ PUEDO HACER? (NEGRO = TENGO / ROJO = FALTA)
     ======================================================================== */
  function renderDisponibles() {
    const evaluated = getAllRecipes().map(evaluateRecipeStock);
    const ready = evaluated.filter((e) => e.canMake).sort((a, b) => b.maxServings - a.maxServings);
    const missing = evaluated.filter((e) => !e.canMake).sort((a, b) => a.missingCount - b.missingCount);

    document.getElementById('readyCountLabel').textContent = ready.length;
    document.getElementById('missingCountLabel').textContent = missing.length;

    const readyGrid = document.getElementById('readyRecipesGrid');
    if (ready.length === 0) {
      readyGrid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          Todavía no completás todos los ingredientes de ningún trago.<br/>
          Cargá tus botellas en <strong>Mi Barra</strong> (o tocá <em>"Tengo básicos"</em>) y acá te van a aparecer los tragos listos para servir 🍸.
        </div>`;
    } else {
      readyGrid.innerHTML = ready.map((evR) => renderAvailCard(evR)).join('');
    }

    const missingGrid = document.getElementById('missingRecipesGrid');
    missingGrid.innerHTML = missing.map((evR) => renderAvailCard(evR)).join('');
  }

  function renderAvailCard(evR) {
    const r = evR.recipe;
    const missingNames = evR.missingRequired.map((m) => m.name);
    const shortMsg = evR.canMake
      ? `¡Podés hacer hasta ${evR.maxServings} vaso${evR.maxServings === 1 ? '' : 's'}!`
      : (evR.missingCount === 1
        ? `Solo te falta: ${missingNames[0]}`
        : `Te faltan ${evR.missingCount} ingredientes`);

    return `
      <article class="avail-card ${evR.canMake ? 'ready' : 'almost'}">
        <div class="avail-head">
          <div style="width:58px; flex-shrink:0;">${ART.renderDrinkArt(r.art, 56)}</div>
          <div style="flex:1; min-width:0;">
            <h4 class="recipe-name" style="font-size:1.55rem; margin-bottom:4px;">${escHtml(r.name)}</h4>
            <span class="avail-status-badge ${evR.canMake ? 'ready' : 'missing'}">
              ${evR.canMake ? '✅' : '⚠️'} ${escHtml(shortMsg)}
            </span>
          </div>
        </div>

        <ul class="ing-checklist">
          ${evR.items.map((it) => {
            const needStr = formatIngredientAmount(it.need, it.unit);
            const haveStr = it.avail > 0 ? `tenés ${formatIngredientAmount(it.avail, it.unit)}` : 'no tenés';
            const cls = it.haveEnough ? 'ing-have' : (it.optional ? 'ing-have' : 'ing-missing');
            return `
              <li class="${cls}">
                <span>
                  ${it.haveEnough ? '✓' : (it.optional ? '○' : '✕')}
                  ${escHtml(it.name)}
                  ${it.optional ? '<small>(opcional)</small>' : ''}
                </span>
                <span class="ing-qty-pill">
                  Necesitás <strong>${escHtml(needStr)}</strong> · ${escHtml(haveStr)}
                </span>
              </li>
            `;
          }).join('')}
        </ul>

        <div class="recipe-card-actions" style="margin-top:auto;">
          <button type="button" class="btn btn-primary btn-sm" data-prep-recipe="${escHtml(r.id)}">🫗 Preparar paso a paso</button>
          ${!evR.canMake
            ? `<button type="button" class="btn btn-accent btn-sm" data-add-missing-shop="${escHtml(r.id)}">🛒 Mandar faltantes a Compras</button>`
            : `<button type="button" class="btn btn-outline btn-sm" data-plan-add="${escHtml(r.id)}">＋ Sumar al plan</button>`}
        </div>
      </article>
    `;
  }

  /* ========================================================================
     PESTAÑA 4: PASO A PASO INTERACTIVO (TRAGO -> RECIPIENTE -> PASOS)
     ======================================================================== */
  function startWizardForRecipe(recipeId) {
    ui.wizard.recipeId = recipeId;
    ui.wizard.step = 2;
    ui.wizard.qty = 1;
    ui.wizard.checkedSteps = {};
    switchTab('preparar');
  }

  function renderWizard() {
    const { step, recipeId, vesselId, qty } = ui.wizard;
    [1, 2, 3].forEach((n) => {
      const pill = document.getElementById(`wizPill${n}`);
      pill.classList.remove('active', 'done');
      if (n < step) pill.classList.add('done');
      if (n === step) pill.classList.add('active');
    });

    const box = document.getElementById('wizardContent');

    if (step === 1) {
      let recipes = getAllRecipes();
      if (ui.wizard.filterOnlyReady) {
        recipes = recipes.filter((r) => evaluateRecipeStock(r).canMake);
      }
      box.innerHTML = `
        <div class="section-header-bar" style="margin-bottom:12px;">
          <h3 style="margin:0; color:var(--ink-primary);">Paso 1: ¿Qué cóctel querés preparar?</h3>
          <button type="button" class="filter-pill ${ui.wizard.filterOnlyReady ? 'active' : ''}" id="btnWizToggleReady">
            ${ui.wizard.filterOnlyReady ? '✅ Mostrando solo los que tengo' : '✨ Filtrar solo los que tengo'}
          </button>
        </div>
        ${recipes.length === 0
          ? `<div class="empty-state">No hay tragos completos en tu barra todavía. Desactivá el filtro para ver todas las recetas.</div>`
          : `<div class="drink-picker-grid">
              ${recipes.map((r) => {
                const ok = evaluateRecipeStock(r).canMake;
                return `
                  <button type="button" class="drink-pick-btn ${r.id === recipeId ? 'selected' : ''}" data-wiz-pick-recipe="${escHtml(r.id)}">
                    ${ART.renderDrinkArt(r.art, 56)}
                    <span class="pick-name">${escHtml(r.name)}</span>
                    <span style="font-size:0.72rem; color:${ok ? 'var(--ok-color)' : 'var(--ink-muted)'}; font-weight:700;">
                      ${ok ? '✓ Tenés todo' : r.category}
                    </span>
                  </button>
                `;
              }).join('')}
            </div>`}
      `;
      return;
    }

    const recipe = getRecipeById(recipeId) || getAllRecipes()[0];
    if (!recipe) {
      ui.wizard.step = 1;
      renderWizard();
      return;
    }

    if (step === 2) {
      box.innerHTML = `
        <div style="display:flex; align-items:center; gap:12px; margin-bottom:16px; flex-wrap:wrap;">
          ${ART.renderDrinkArt(recipe.art, 58)}
          <div style="flex:1;">
            <div style="font-size:0.76rem; font-weight:700; color:var(--ink-muted); text-transform:uppercase;">Trago elegido</div>
            <h3 class="recipe-name" style="margin:0; font-size:1.85rem;">${escHtml(recipe.name)}</h3>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="btnWizBack1">← Cambiar trago</button>
        </div>

        <h4 style="margin:0 0 6px; color:var(--ink-primary);">Paso 2: ¿En qué vaso o jarra lo vas a preparar?</h4>
        <p class="section-lead" style="margin-top:0;">Calculamos automáticamente los mililitros y proporciones exactas.</p>

        <div class="vessel-grid">
          ${DATA.VESSELS.map((v) => `
            <button type="button" class="vessel-card ${v.id === vesselId ? 'selected' : ''}" data-wiz-vessel="${v.id}">
              <span class="vessel-icon">${v.icon}</span>
              <span class="vessel-title">${escHtml(v.name)}</span>
              <span class="vessel-sub"><strong>${escHtml(v.capacity)}</strong></span>
              <span class="vessel-sub">${escHtml(v.note)}</span>
            </button>
          `).join('')}
        </div>

        <div class="plan-row" style="margin-bottom:16px;">
          <div>
            <strong>¿Cuántos vasos / jarras querés hacer ahora?</strong>
            <div class="helper-note">Si hacés 2 jarras o 3 vasos a la vez, te sumamos todo.</div>
          </div>
          <div class="plan-controls">
            <button type="button" class="stepper-btn" id="btnWizQtyMinus">−</button>
            <strong style="min-width:36px; text-align:center; font-size:1.1rem;">${qty}</strong>
            <button type="button" class="stepper-btn" id="btnWizQtyPlus">＋</button>
          </div>
        </div>

        <button type="button" class="btn btn-accent" id="btnWizGoStep3" style="width:100%; font-size:1rem;">
          Ver ingredientes y paso a paso →
        </button>
      `;
      return;
    }

    // PASO 3: MEDIDAS ESCALADAS + PASOS TILDABLES
    const vessel = DATA.VESSELS.find((v) => v.id === vesselId) || DATA.VESSELS[1];
    const totalFactor = vessel.factor * qty;
    const rawSteps = vessel.isPitcher
      ? (recipe.stepsPitcher && recipe.stepsPitcher.length ? recipe.stepsPitcher : recipe.stepsGlass)
      : (recipe.stepsGlass || []);

    // Reemplazar placeholders {gin}, {tonica}, etc. por cantidades escaladas reales
    const formattedSteps = rawSteps.map((st) => {
      return st.replace(/\{([a-z0-9_]+)\}/gi, (_, key) => {
        const req = recipe.ingredients.find((i) => i.id === key);
        if (!req) return key;
        return formatIngredientAmount(req.amount * totalFactor, req.unit);
      });
    });

    box.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:14px;">
        <div style="display:flex; align-items:center; gap:12px;">
          ${ART.renderDrinkArt(recipe.art, 60)}
          <div>
            <h3 class="recipe-name" style="margin:0; font-size:1.85rem;">${escHtml(recipe.name)}</h3>
            <div style="font-size:0.86rem; font-weight:700; color:var(--ink-primary);">
              ${vessel.icon} ${qty} × ${escHtml(vessel.name)} (${escHtml(vessel.capacity)})
            </div>
          </div>
        </div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn btn-outline btn-sm" id="btnWizBack2">← Cambiar vaso/jarra</button>
          <button type="button" class="btn btn-outline btn-sm" id="btnWizBack1">Otro trago</button>
        </div>
      </div>

      <div class="scaled-measures-box">
        <strong style="color:var(--ink-primary);">📋 Lo que necesitás tener a mano:</strong>
        <div class="scaled-measures-grid">
          ${recipe.ingredients.map((req) => {
            const ing = getIngredientById(req.id);
            const scaled = req.amount * totalFactor;
            return `
              <div class="scaled-ing-chip">
                <span>${escHtml(ing ? ing.name : req.id)}</span>
                <strong style="color:var(--ink-accent);">${escHtml(formatIngredientAmount(scaled, req.unit))}</strong>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <h4 style="margin:0 0 8px; color:var(--ink-primary);">Tocá cada paso para ir tildándolo:</h4>
      <div class="step-list">
        ${formattedSteps.map((text, idx) => {
          const checked = Boolean(ui.wizard.checkedSteps[idx]);
          return `
            <div class="step-item ${checked ? 'checked' : ''}" data-wiz-toggle-step="${idx}">
              <div class="step-num">${checked ? '✓' : idx + 1}</div>
              <div class="step-text">${escHtml(text)}</div>
            </div>
          `;
        }).join('')}
      </div>

      <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:16px;">
        <button type="button" class="btn btn-primary" id="btnWizDeductStock" style="flex:1;">
          ✅ ¡Trago listo! Descontar de Mi Barra
        </button>
        <button type="button" class="btn btn-outline" id="btnWizRestart">
          Preparar otro trago
        </button>
      </div>
    `;
  }

  /* ========================================================================
     PESTAÑA 5: PLANIFICADOR, LISTA GENERAL Y LISTAS POR INTEGRANTE
     ======================================================================== */
  function calculatePlanShoppingNeeds() {
    const ev = getActiveEvent();
    const totalsNeeded = {}; // { ingId: totalAmount }

    Object.entries(ev.plan || {}).forEach(([recipeId, servings]) => {
      if (servings <= 0) return;
      const recipe = getRecipeById(recipeId);
      if (!recipe) return;
      recipe.ingredients.forEach((req) => {
        if (req.optional) return;
        totalsNeeded[req.id] = (totalsNeeded[req.id] || 0) + req.amount * servings;
      });
    });

    const results = [];
    Object.entries(totalsNeeded).forEach(([ingId, needed]) => {
      const ing = getIngredientById(ingId);
      if (!ing) return;
      const have = getAvailableAmount(ingId);
      const deficit = Math.max(0, needed - have);
      const packsToBuy = deficit > 0 ? Math.ceil(deficit / ing.bottleSize) : 0;
      results.push({
        ingId,
        ing,
        needed,
        have,
        deficit,
        packsToBuy
      });
    });

    return results.sort((a, b) => b.packsToBuy - a.packsToBuy);
  }

  function addItemToShoppingList({ ingId = null, name, qtyText, assignedTo = null }) {
    const ev = getActiveEvent();
    // Evitar duplicados: si ya existe por ingId o nombre (no comprado), actualizar cantidad
    const existing = ev.shoppingList.find((it) =>
      (ingId && it.ingId === ingId) ||
      (!ingId && it.name.toLowerCase() === name.toLowerCase())
    );
    if (existing) {
      existing.qtyText = qtyText;
      if (assignedTo && !existing.assignedTo) existing.assignedTo = assignedTo;
      return false; // actualizado, no duplicado
    }
    ev.shoppingList.push({
      id: STORAGE.uid('shop'),
      ingId,
      name,
      qtyText,
      assignedTo,
      bought: false
    });
    return true;
  }

  function renderCompras() {
    document.querySelectorAll('.subtab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.subtab === ui.comprasSubtab);
    });

    const box = document.getElementById('comprasSubtabContent');
    if (ui.comprasSubtab === 'plan') renderSubtabPlan(box);
    else if (ui.comprasSubtab === 'lista') renderSubtabLista(box);
    else renderSubtabManada(box);
    updateNavBadges();
  }

  function renderSubtabPlan(box) {
    const ev = getActiveEvent();
    const allRecipes = getAllRecipes();
    const needs = calculatePlanShoppingNeeds();
    const toBuy = needs.filter((n) => n.packsToBuy > 0);
    const totalServings = Object.values(ev.plan || {}).reduce((acc, v) => acc + (v || 0), 0);

    box.innerHTML = `
      <div class="framed-paper" style="margin-bottom:18px; padding:18px;">
        <div class="plan-row" style="margin-bottom:12px; background:var(--paper-bg);">
          <div>
            <strong style="color:var(--ink-primary);">👥 ¿Para cuántas personas es la reunión?</strong>
            <div class="helper-note">Sugerencia: calculá unos 2 o 3 vasos por persona (~${(ev.planPeople || 8) * 2}–${(ev.planPeople || 8) * 3} vasos totales).</div>
          </div>
          <div class="plan-controls">
            <button type="button" class="stepper-btn" id="btnPeopleMinus">−</button>
            <strong style="min-width:44px; text-align:center; font-size:1.15rem;">${ev.planPeople || 8}</strong>
            <button type="button" class="stepper-btn" id="btnPeoplePlus">＋</button>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <span style="font-size:0.88rem; font-weight:700; color:var(--ink-accent);">
            🍸 Llevás planificados: ${totalServings} vaso${totalServings === 1 ? '' : 's'} (${(totalServings / 6).toFixed(1).replace(/\.0$/, '')} ${totalServings === 6 ? 'jarra' : 'jarras'} x6)
          </span>
          ${totalServings > 0 ? `<button type="button" class="btn btn-outline btn-sm" id="btnClearPlan">Limpiar plan</button>` : ''}
        </div>
      </div>

      ${needs.length > 0 ? `
        <div class="framed-paper" style="margin-bottom:20px; padding:18px; border-color:var(--ink-accent);">
          <div class="section-header-bar" style="margin-bottom:10px;">
            <div>
              <h3 style="margin:0; color:var(--ink-accent);">🛍️ Qué tenés que comprar para este plan</h3>
              <p class="section-lead" style="margin:2px 0 0;">Ya descontamos automáticamente lo que cargaste en <strong>Mi Barra</strong>.</p>
            </div>
            ${toBuy.length > 0
              ? `<button type="button" class="btn btn-accent" id="btnPushPlanToShop">＋ Pasar ${toBuy.length} faltantes a Lista de Compras</button>`
              : `<span class="avail-status-badge ready">✅ ¡Ya tenés todo en tu barra!</span>`}
          </div>

          <ul class="ing-checklist">
            ${needs.map((n) => `
              <li class="${n.packsToBuy === 0 ? 'ing-have' : 'ing-missing'}">
                <span>
                  ${n.packsToBuy === 0 ? '✓' : '🛒'} <strong>${escHtml(n.ing.name)}</strong>
                  <small>(necesitás ${escHtml(formatIngredientAmount(n.needed, n.ing.unit))} · tenés ${escHtml(formatIngredientAmount(n.have, n.ing.unit))})</small>
                </span>
                <span class="ing-qty-pill">
                  ${n.packsToBuy === 0
                    ? 'Cubierto'
                    : `Comprar <strong>${n.packsToBuy} × ${escHtml(n.ing.packLabel)}</strong>`}
                </span>
              </li>
            `).join('')}
          </ul>
        </div>
      ` : ''}

      <h3 style="margin:0 0 10px; color:var(--ink-primary);">Elegí los tragos y cuántas porciones querés preparar:</h3>
      ${allRecipes.map((r) => {
        const count = Number(ev.plan[r.id]) || 0;
        return `
          <div class="plan-row" style="${count > 0 ? 'border-color:var(--ink-primary); background:color-mix(in srgb, var(--ok-bg) 25%, var(--paper-card));' : ''}">
            <div style="display:flex; align-items:center; gap:10px; min-width:180px;">
              ${ART.renderDrinkArt(r.art, 44)}
              <div>
                <div style="font-weight:700; color:var(--ink-text);">${escHtml(r.name)}</div>
                <div class="helper-note" style="margin:0;">${count > 0 ? `${count} vaso${count === 1 ? '' : 's'} (${(count / 6).toFixed(1).replace(/\.0$/, '')} ${count === 6 ? 'jarra' : 'jarras'} x6)` : r.category}</div>
              </div>
            </div>
            <div class="plan-controls">
              <button type="button" class="stepper-btn" data-plan-delta="${escHtml(r.id)}" data-delta="-1">−1</button>
              <strong style="min-width:34px; text-align:center;">${count}</strong>
              <button type="button" class="stepper-btn" data-plan-delta="${escHtml(r.id)}" data-delta="1">＋1</button>
              <button type="button" class="btn btn-outline btn-sm" data-plan-delta="${escHtml(r.id)}" data-delta="6" title="Sumar una jarra de 6 vasos">＋Jarra x6</button>
            </div>
          </div>
        `;
      }).join('')}
    `;
  }

  function renderSubtabLista(box) {
    const ev = getActiveEvent();
    const members = ev.members || [];
    const list = ev.shoppingList || [];
    const pending = list.filter((i) => !i.bought).length;

    box.innerHTML = `
      <div class="framed-paper" style="padding:16px; margin-bottom:16px;">
        <form id="formAddShopItem" style="display:flex; gap:8px; flex-wrap:wrap;">
          <input type="text" id="newShopName" class="input-text" style="flex:2; min-width:160px;" placeholder="Agregar a la lista (ej: Hielo 3kg, Campari, Vasos, Carbón...)" required />
          <input type="text" id="newShopQty" class="input-text" style="flex:1; min-width:110px;" placeholder="Cantidad (ej: 2 bolsas)" />
          <select id="newShopAssign" class="input-select" style="flex:1; min-width:130px;">
            <option value="">Sin asignar</option>
            ${members.map((m) => `<option value="${escHtml(m.id)}" ${state.currentUser && state.currentUser.id === m.id ? 'selected' : ''}>Trae: ${escHtml(m.name)}</option>`).join('')}
          </select>
          <button type="submit" class="btn btn-accent">＋ Agregar</button>
        </form>
      </div>

      <div class="section-header-bar" style="margin-bottom:10px;">
        <div style="font-size:0.9rem; font-weight:700; color:var(--ink-primary);">
          🛒 ${list.length} ítems en total · ${pending} pendientes
        </div>
        ${list.length > 0 ? `<button type="button" class="btn btn-outline btn-sm" id="btnCopyShopAll">📋 Copiar lista para WhatsApp</button>` : ''}
      </div>

      ${list.length === 0 ? `
        <div class="empty-state">
          La lista de compras está vacía.<br/>
          Armá tu <strong>Plan de Tragos</strong> o agregá hielo, gaseosas y botellas arriba para repartirlas entre la familia.
        </div>
      ` : list.map((item) => {
        const assignedMember = members.find((m) => m.id === item.assignedTo);
        return `
          <div class="shopping-item ${item.bought ? 'bought' : ''}">
            <input type="checkbox" class="shop-check" data-shop-toggle="${escHtml(item.id)}" ${item.bought ? 'checked' : ''} aria-label="Marcar como comprado" />
            <div class="shop-info">
              <div class="shop-title">${escHtml(item.name)}</div>
              <div class="shop-sub">${escHtml(item.qtyText || '1 unidad')}</div>
            </div>
            <div class="shop-assign-wrap">
              ${assignedMember ? `<span style="display:inline-flex; align-items:center;">${ART.renderPet(assignedMember.petId, ev.theme, 28)}</span>` : ''}
              <select class="assign-select" data-shop-assign="${escHtml(item.id)}" aria-label="Asignar a integrante">
                <option value="">Sin asignar</option>
                ${members.map((m) => `<option value="${escHtml(m.id)}" ${item.assignedTo === m.id ? 'selected' : ''}>${escHtml(m.name)}</option>`).join('')}
              </select>
              ${state.currentUser && item.assignedTo !== state.currentUser.id
                ? `<button type="button" class="btn btn-outline btn-sm" data-shop-claim="${escHtml(item.id)}">Lo traigo yo</button>`
                : ''}
              <button type="button" class="btn btn-outline btn-sm" style="color:var(--missing-color);" data-shop-del="${escHtml(item.id)}" aria-label="Quitar">✕</button>
            </div>
          </div>
        `;
      }).join('')}
    `;
  }

  function renderSubtabManada(box) {
    const ev = getActiveEvent();
    const members = ev.members || [];
    const list = ev.shoppingList || [];
    const unassigned = list.filter((i) => !i.assignedTo);

    box.innerHTML = `
      <div class="framed-paper" style="padding:16px; margin-bottom:18px;">
        <h4 style="margin:0 0 10px; color:var(--ink-primary);">🐾 Sumar integrante de la familia</h4>
        <form id="formAddMember" style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <input type="text" id="newMemberName" class="input-text" style="flex:1.5; min-width:150px;" placeholder="Nombre (ej: Papá, Tía Ana, Sofi...)" required />
          <select id="newMemberPet" class="input-select" style="flex:1; min-width:140px;">
            ${DATA.MANADA_PETS.map((p) => `<option value="${p.id}">Mascota: ${p.name}</option>`).join('')}
          </select>
          <button type="submit" class="btn btn-primary">＋ Sumar a la manada</button>
        </form>
      </div>

      ${unassigned.length > 0 ? `
        <div class="avail-banner partial" style="margin-bottom:18px;">
          <div>
            <h3>⚠️ Hay ${unassigned.length} cosas sin asignar todavía</h3>
            <p>${unassigned.map((u) => u.name).slice(0, 5).join(', ')}${unassigned.length > 5 ? '...' : ''}</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="btnGoAssignList">Ir a asignar →</button>
        </div>
      ` : ''}

      ${members.length === 0 ? `
        <div class="empty-state">
          Todavía no hay integrantes cargados en este evento.<br/>
          Sumá a tu familia arriba (o elegí tu perfil en el botón de arriba a la derecha) para repartir la lista de compras.
        </div>
      ` : `
        <div class="member-cards-grid">
          ${members.map((m) => {
            const myItems = list.filter((it) => it.assignedTo === m.id);
            const isMe = state.currentUser && state.currentUser.id === m.id;
            return `
              <div class="member-card ${isMe ? 'is-me' : ''}">
                <div class="member-head">
                  ${ART.renderPet(m.petId, ev.theme, 62)}
                  <div style="flex:1; min-width:0;">
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                      <strong style="font-size:1.05rem; color:var(--ink-primary);">${escHtml(m.name)}</strong>
                      ${isMe ? `<span class="recipe-tag">Sos vos</span>` : ''}
                    </div>
                    <div class="helper-note" style="margin:2px 0 0;">
                      ${myItems.length === 0 ? 'Sin compras asignadas' : `${myItems.filter((x) => x.bought).length}/${myItems.length} comprados`}
                    </div>
                  </div>
                  <button type="button" class="btn btn-outline btn-sm" data-copy-member="${escHtml(m.id)}" title="Copiar lista individual">📋</button>
                </div>

                ${myItems.length === 0
                  ? `<div style="font-size:0.84rem; color:var(--ink-muted); padding:8px; background:var(--paper-bg); border-radius:10px;">
                      Todavía no tiene nada asignado. Asignale algo desde la <strong>Lista General</strong> o agregale abajo.
                    </div>`
                  : `<ul class="ing-checklist">
                      ${myItems.map((it) => `
                        <li class="${it.bought ? 'ing-have' : ''}" style="cursor:pointer;">
                          <label style="display:flex; align-items:center; gap:8px; flex:1; cursor:pointer; ${it.bought ? 'text-decoration:line-through; opacity:0.7;' : ''}">
                            <input type="checkbox" class="shop-check" style="width:20px; height:20px;" data-shop-toggle="${escHtml(it.id)}" ${it.bought ? 'checked' : ''} />
                            <span><strong>${escHtml(it.name)}</strong> <small>(${escHtml(it.qtyText || '1 u.')})</small></span>
                          </label>
                        </li>
                      `).join('')}
                    </ul>`}

                <form class="inline-member-add" data-member-quick-add="${escHtml(m.id)}" style="display:flex; gap:6px; margin-top:auto;">
                  <input type="text" class="input-text" style="min-height:36px; padding:6px 10px; font-size:0.82rem;" placeholder="Sumar ítem a ${escHtml(m.name)}..." required />
                  <button type="submit" class="btn btn-outline btn-sm">＋</button>
                </form>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  /* ========================================================================
     MODALES: PERFIL, AGREGAR TRAGO, AGREGAR BOTELLA, EVENTOS, COMPARTIR, BORRAR
     ======================================================================== */
  function openModal(id) {
    document.getElementById(id).classList.add('open');
  }

  function closeModal(id) {
    document.getElementById(id).classList.remove('open');
  }

  function openProfileModal() {
    const ev = getActiveEvent();
    const petGrid = document.getElementById('profilePetGrid');
    if (state.currentUser) {
      document.getElementById('profileNameInput').value = state.currentUser.name;
      ui.selectedProfilePet = state.currentUser.petId;
    }

    const renderPetGrid = () => {
      petGrid.innerHTML = DATA.MANADA_PETS.map((p) => `
        <button type="button" class="pet-card selectable ${ui.selectedProfilePet === p.id ? 'selected' : ''}" data-pick-pet="${p.id}">
          ${ART.renderPet(p.id, ev.theme, 66)}
          <span class="pet-name" style="font-size:1.25rem;">${p.name}</span>
        </button>
      `).join('');
    };
    renderPetGrid();

    // Mostrar miembros existentes del evento para entrar en 1 toque
    const existingWrap = document.getElementById('existingMembersPickWrap');
    const members = ev.members || [];
    if (members.length > 0) {
      existingWrap.innerHTML = `
        <div class="form-label">O tocá tu nombre si ya estás en este evento:</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${members.map((m) => `
            <button type="button" class="profile-chip" data-quick-login="${escHtml(m.id)}">
              <span class="mini-pet">${ART.renderPet(m.petId, ev.theme, 28)}</span>
              <span>${escHtml(m.name)}</span>
            </button>
          `).join('')}
        </div>
      `;
    } else {
      existingWrap.innerHTML = '';
    }

    openModal('modalProfile');
  }

  function openAddRecipeModal() {
    const catSel = document.getElementById('newRecipeCategory');
    catSel.innerHTML = DATA.RECIPE_CATEGORIES.map((c) => `<option value="${escHtml(c)}">${escHtml(c)}</option>`).join('');

    const artPicker = document.getElementById('recipeArtPicker');
    const renderArtPicker = () => {
      artPicker.innerHTML = ART.DRINK_ART_CATALOG.map((a) => `
        <button type="button" class="art-pick-option ${ui.selectedRecipeArt === a.id ? 'selected' : ''}" data-pick-recipe-art="${a.id}">
          ${ART.renderDrinkArt(a.id, 42)}
          <span>${escHtml(a.label.split(' ')[0])}</span>
        </button>
      `).join('');
    };
    renderArtPicker();

    const ingsList = document.getElementById('newRecipeIngsList');
    ingsList.innerHTML = '';
    addRecipeIngRow();
    addRecipeIngRow();

    document.getElementById('newRecipeName').value = '';
    document.getElementById('newRecipeNote').value = '';
    document.getElementById('newRecipeSteps').value = '';
    openModal('modalAddRecipe');
  }

  function addRecipeIngRow() {
    const ingsList = document.getElementById('newRecipeIngsList');
    const allIngs = getAllIngredients();
    const row = document.createElement('div');
    row.className = 'inline-ing-row';
    row.innerHTML = `
      <select class="input-select r-ing-id" style="min-height:38px; padding:6px 8px; font-size:0.84rem;">
        ${allIngs.map((i) => `<option value="${escHtml(i.id)}">${escHtml(i.name)}</option>`).join('')}
      </select>
      <input type="number" class="input-text r-ing-amt" style="min-height:38px; padding:6px 8px; font-size:0.84rem;" value="50" min="0.25" step="any" required />
      <select class="input-select r-ing-unit" style="min-height:38px; padding:6px 6px; font-size:0.82rem;">
        <option value="ml">ml</option>
        <option value="u">u.</option>
        <option value="hojas">hojas</option>
        <option value="cditas">cditas</option>
        <option value="porc">porc</option>
      </select>
      <button type="button" class="btn btn-outline btn-sm" style="min-height:38px; padding:0;" onclick="this.parentElement.remove()">✕</button>
    `;
    ingsList.appendChild(row);
  }

  function openAddBottleModal() {
    const picker = document.getElementById('bottleArtPicker');
    picker.innerHTML = ART.BOTTLE_ART_CATALOG.map((b) => `
      <button type="button" class="art-pick-option ${ui.selectedBottleArt === b.id ? 'selected' : ''}" data-pick-bottle-art="${b.id}">
        ${ART.renderBottleArt(b.id, 0.85, 38)}
        <span style="text-align:center;">${escHtml(b.label.split('(')[0].trim())}</span>
      </button>
    `).join('');
    document.getElementById('newBottleName').value = '';
    document.getElementById('newBottleSize').value = '750';
    openModal('modalAddBottle');
  }

  function openEventsModal() {
    const evList = document.getElementById('savedEventsList');
    evList.innerHTML = state.events.map((ev) => {
      const theme = DATA.THEMES[ev.theme] || DATA.THEMES.navidad;
      const isCurrent = ev.id === state.activeEventId;
      const bottlesCount = Object.values(ev.inventory || {}).filter((v) => v > 0).length;
      const shopCount = (ev.shoppingList || []).length;
      return `
        <div class="event-item-card ${isCurrent ? 'current' : ''}">
          <div>
            <div style="font-weight:700; color:var(--ink-primary);">
              ${theme.emoji} ${escHtml(ev.name)} ${isCurrent ? '<span class="recipe-tag">Abierta</span>' : ''}
            </div>
            <div class="helper-note" style="margin:2px 0 0;">
              Tema: ${theme.label} · ${bottlesCount} botellas · ${shopCount} ítems compras · ${(ev.members || []).length} integrantes
            </div>
          </div>
          <div style="display:flex; gap:6px;">
            ${!isCurrent ? `<button type="button" class="btn btn-primary btn-sm" data-switch-event="${escHtml(ev.id)}">Abrir</button>` : ''}
            <button type="button" class="btn btn-outline btn-sm" data-dup-event="${escHtml(ev.id)}" title="Duplicar">📄</button>
            ${state.events.length > 1 ? `<button type="button" class="btn btn-outline btn-sm" style="color:var(--missing-color);" data-del-event="${escHtml(ev.id)}" title="Eliminar">🗑️</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    const sel = document.getElementById('newEventTheme');
    sel.innerHTML = Object.values(DATA.THEMES).map((t) =>
      `<option value="${t.id}">${t.emoji} ${t.label} — ${t.petOutfitDesc}</option>`
    ).join('');
    document.getElementById('newEventName').value = '';
    openModal('modalEvents');
  }

  async function openShareModal() {
    const ev = getActiveEvent();
    const theme = DATA.THEMES[ev.theme] || DATA.THEMES.navidad;
    document.getElementById('shareEventNameLabel').textContent = `${theme.emoji} ${ev.name}`;
    const url = await STORAGE.buildShareUrl(ev);
    const field = document.getElementById('shareLinkField');
    field.value = url;

    const waText = encodeURIComponent(`¡Hola familia! 🥂 Armé el recetario y la lista de tragos para ${ev.name}. Entrá desde este link para ver las recetas y anotar qué traés:\n${url}`);
    document.getElementById('btnShareWhatsApp').href = `https://wa.me/?text=${waText}`;

    const hint = document.getElementById('shareLocalHint');
    if (window.location.protocol === 'file:') {
      hint.innerHTML = '💡 <strong>Tip para compartir con tu familia:</strong> Estás viendo el archivo local. Subí esta carpeta gratis a <strong>Netlify Drop</strong> (app.netlify.com/drop) o <strong>GitHub Pages</strong> y este botón generará automáticamente tu link público para WhatsApp.';
    } else {
      hint.textContent = '¡Listo! Cualquier persona con este link puede abrir exactamente esta festividad desde el celular o la compu.';
    }

    openModal('modalShare');
  }

  function openClearModal() {
    const ev = getActiveEvent();
    document.getElementById('clearCurrentName').textContent = ev.name;
    openModal('modalClear');
  }

  /* ---------- RENDER COMPLETO ---------- */
  function renderAll() {
    applyTheme();
    updateNavBadges();
    renderRecetario();
    renderBarra();
    renderDisponibles();
    renderWizard();
    renderCompras();
  }

  /* ========================================================================
     EVENT LISTENERS GLOBALES (DELEGACIÓN LIMPIA)
     ======================================================================== */
  function bindEvents() {
    // Navegación principal (desktop + mobile)
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Cerrar modales
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bg) => {
      bg.addEventListener('click', (e) => {
        if (e.target === bg) bg.classList.remove('open');
      });
    });

    // Botones del header
    document.getElementById('btnOpenProfile').addEventListener('click', openProfileModal);
    document.getElementById('btnOpenEvents').addEventListener('click', openEventsModal);
    document.getElementById('btnOpenEventsTop').addEventListener('click', openEventsModal);
    document.getElementById('btnShareLink').addEventListener('click', openShareModal);
    document.getElementById('btnOpenClear').addEventListener('click', openClearModal);

    // Botones de acciones de pestañas
    document.getElementById('btnAddRecipe').addEventListener('click', openAddRecipeModal);
    document.getElementById('btnAddBottle').addEventListener('click', openAddBottleModal);
    document.getElementById('btnAddRecipeIngRow').addEventListener('click', addRecipeIngRow);
    document.getElementById('btnGoAvailable').addEventListener('click', () => switchTab('disponibles'));
    document.getElementById('btnBackToBar').addEventListener('click', () => switchTab('barra'));

    document.getElementById('btnQuickBasics').addEventListener('click', () => {
      const ev = getActiveEvent();
      ev.inventory.hielo = Math.max(ev.inventory.hielo || 0, 1);
      ev.inventory.azucar = Math.max(ev.inventory.azucar || 0, 1);
      ev.inventory.limon = Math.max(ev.inventory.limon || 0, 1);
      ev.inventory.soda = Math.max(ev.inventory.soda || 0, 1);
      persist();
      renderBarra();
      showToast('🧊 Sumamos hielo, azúcar, limones y soda a Mi Barra');
    });

    // Buscadores
    document.getElementById('recipeSearchInput').addEventListener('input', (e) => {
      ui.recipeSearch = e.target.value;
      renderRecetario();
    });
    document.getElementById('barSearchInput').addEventListener('input', (e) => {
      ui.barSearch = e.target.value;
      renderBarra();
    });

    // Pills de Mi Barra
    document.getElementById('barCategoryPills').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-barcat]');
      if (!btn) return;
      ui.barCategory = btn.dataset.barcat;
      document.querySelectorAll('#barCategoryPills .filter-pill').forEach((p) => p.classList.toggle('active', p === btn));
      renderBarra();
    });

    // Subtabs de Compras
    document.querySelectorAll('.subtab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.comprasSubtab = btn.dataset.subtab;
        renderCompras();
      });
    });

    // Formulario Perfil rápido
    document.getElementById('formProfile').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('profileNameInput').value.trim();
      if (!name) return;
      const ev = getActiveEvent();
      let existing = ev.members.find((m) => m.name.toLowerCase() === name.toLowerCase());
      if (existing) {
        existing.petId = ui.selectedProfilePet;
      } else {
        existing = { id: STORAGE.uid('mem'), name, petId: ui.selectedProfilePet };
        ev.members.push(existing);
      }
      state.currentUser = { ...existing };
      persist();
      renderHeaderProfile();
      if (ui.activeTab === 'compras') renderCompras();
      closeModal('modalProfile');
      showToast(`¡Bienvenido/a ${name}! 🐾`);
    });

    // Formulario Agregar Trago
    document.getElementById('formAddRecipe').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('newRecipeName').value.trim();
      const category = document.getElementById('newRecipeCategory').value;
      const note = document.getElementById('newRecipeNote').value.trim() || 'Receta especial de la familia.';
      const rawSteps = document.getElementById('newRecipeSteps').value
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const rows = Array.from(document.querySelectorAll('#newRecipeIngsList .inline-ing-row'));
      const ingredients = rows.map((row) => ({
        id: row.querySelector('.r-ing-id').value,
        amount: Math.max(0.25, parseFloat(row.querySelector('.r-ing-amt').value) || 50),
        unit: row.querySelector('.r-ing-unit').value
      }));

      if (!name || ingredients.length === 0) return;
      const steps = rawSteps.length > 0 ? rawSteps : [
        'Llená el vaso o jarra con abundante hielo.',
        'Sumá todos los ingredientes en orden, empezando por el alcohol.',
        'Revolvé suavemente y disfrutá bien frío.'
      ];

      const ev = getActiveEvent();
      ev.customRecipes.push({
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

      persist();
      closeModal('modalAddRecipe');
      renderRecetario();
      updateNavBadges();
      showToast(`🍹 Agregamos "${name}" al recetario`);
    });

    // Formulario Agregar Botella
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

      const ev = getActiveEvent();
      const newIng = {
        id: STORAGE.uid('ing'),
        name,
        category,
        unit,
        bottleSize,
        packLabel,
        icon: ui.selectedBottleArt,
        isCustom: true
      };
      ev.customIngredients.push(newIng);
      ev.inventory[newIng.id] = 1; // ya lo marca con 1 unidad en stock
      persist();
      closeModal('modalAddBottle');
      renderBarra();
      showToast(`🍾 Agregamos "${name}" a Mi Barra`);
    });

    // Formulario Nueva Festividad
    document.getElementById('formNewEvent').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('newEventName').value.trim();
      const theme = document.getElementById('newEventTheme').value;
      if (!name) return;

      const newEv = STORAGE.createEmptyEvent(name, theme);
      if (state.currentUser) {
        newEv.members.push({ ...state.currentUser });
      }
      state.events.push(newEv);
      state.activeEventId = newEv.id;
      persist();
      closeModal('modalEvents');
      renderAll();
      showToast(`🎉 ¡Creamos "${name}"! Tus eventos anteriores siguen guardados.`);
    });

    // Copiar link compartible
    document.getElementById('btnCopyShareLink').addEventListener('click', async () => {
      const field = document.getElementById('shareLinkField');
      try {
        await navigator.clipboard.writeText(field.value);
        showToast('🔗 ¡Link copiado! Pegalo en WhatsApp para compartir.');
      } catch {
        field.select();
        document.execCommand('copy');
        showToast('🔗 ¡Link copiado!');
      }
    });

    // Confirmaciones de borrado permanente
    document.getElementById('btnConfirmClearCurrent').addEventListener('click', () => {
      const ev = getActiveEvent();
      ev.inventory = {};
      ev.plan = {};
      ev.shoppingList = [];
      persist();
      closeModal('modalClear');
      renderAll();
      showToast(`🧹 Vaciamos los datos de "${ev.name}"`);
    });

    document.getElementById('btnConfirmClearAll').addEventListener('click', () => {
      STORAGE.clearAllStorage();
      state = STORAGE.createInitialState();
      persist();
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      closeModal('modalClear');
      renderAll();
      showToast('🗑️ Historial borrado permanentemente');
    });

    // DELEGACIÓN DE CLICKS EN TODO EL DOCUMENTO
    document.addEventListener('click', (e) => {
      const target = e.target;

      // Cambiar tema rápido en portada
      const themeBtn = target.closest('[data-set-theme]');
      if (themeBtn) {
        const ev = getActiveEvent();
        ev.theme = themeBtn.dataset.setTheme;
        persist();
        applyTheme();
        if (ui.activeTab === 'compras') renderCompras();
        showToast(`Tema cambiado a ${DATA.THEMES[ev.theme].label} ${DATA.THEMES[ev.theme].emoji}`);
        return;
      }

      // Filtro categoría recetario
      const rcat = target.closest('[data-rcat]');
      if (rcat) {
        ui.recipeCategory = rcat.dataset.rcat;
        renderRecetario();
        return;
      }

      // Ir al paso a paso desde receta o disponibles
      const prepBtn = target.closest('[data-prep-recipe]');
      if (prepBtn) {
        startWizardForRecipe(prepBtn.dataset.prepRecipe);
        return;
      }

      // Sumar al plan desde receta
      const planAdd = target.closest('[data-plan-add]');
      if (planAdd) {
        const ev = getActiveEvent();
        const rId = planAdd.dataset.planAdd;
        ev.plan[rId] = (Number(ev.plan[rId]) || 0) + 6;
        persist();
        const r = getRecipeById(rId);
        showToast(`🍸 Sumamos 1 jarra (6 vasos) de ${r ? r.name : 'trago'} al Plan`);
        return;
      }

      // Borrar receta custom
      const delCustomRec = target.closest('[data-del-custom-recipe]');
      if (delCustomRec) {
        if (!confirm('¿Eliminar esta receta personalizada?')) return;
        const ev = getActiveEvent();
        ev.customRecipes = ev.customRecipes.filter((r) => r.id !== delCustomRec.dataset.delCustomRecipe);
        persist();
        renderRecetario();
        return;
      }

      // Inventario Mi Barra: +1 / -1 enteras + toggle fracción empezada (+¼, +½, +¾)
      const invWhole = target.closest('[data-inv-whole]');
      if (invWhole) {
        const id = invWhole.dataset.invWhole;
        const delta = parseInt(invWhole.dataset.delta, 10);
        const cur = Number(getActiveEvent().inventory[id]) || 0;
        if (delta < 0 && cur > 0 && cur < 1) {
          // Si solo tenía una fracción (ej: ½) y toca -1, pasa a 0
          updateInventory(id, 0);
        } else {
          updateInventory(id, Math.max(0, cur + delta));
        }
        return;
      }

      const invFrac = target.closest('[data-inv-frac]');
      if (invFrac) {
        const id = invFrac.dataset.invFrac;
        const chosenFrac = parseFloat(invFrac.dataset.frac);
        const cur = Number(getActiveEvent().inventory[id]) || 0;
        const whole = Math.floor(cur + 0.001);
        const curFrac = Math.round((cur - whole) * 4) / 4;
        // Toggle: si ya estaba marcada esa fracción, la saca; si no, la suma a las enteras
        const nextFrac = Math.abs(curFrac - chosenFrac) < 0.01 ? 0 : chosenFrac;
        updateInventory(id, whole + nextFrac);
        return;
      }

      const invSet = target.closest('[data-inv-set]');
      if (invSet) {
        updateInventory(invSet.dataset.invSet, parseFloat(invSet.dataset.val));
        return;
      }

      // Mandar faltantes de una receta directo a Compras
      const addMiss = target.closest('[data-add-missing-shop]');
      if (addMiss) {
        const recipe = getRecipeById(addMiss.dataset.addMissingShop);
        if (!recipe) return;
        const evStock = evaluateRecipeStock(recipe);
        let added = 0;
        evStock.missingRequired.forEach((m) => {
          if (m.ing) {
            const wasNew = addItemToShoppingList({
              ingId: m.ing.id,
              name: m.ing.name,
              qtyText: `1 × ${m.ing.packLabel}`
            });
            if (wasNew) added++;
          }
        });
        persist();
        updateNavBadges();
        showToast(added > 0
          ? `🛒 Agregamos ${added} faltante${added === 1 ? '' : 's'} de ${recipe.name} a Compras`
          : `🛒 Los faltantes de ${recipe.name} ya estaban en tu Lista de Compras`);
        return;
      }

      // WIZARD PASO A PASO
      if (target.closest('#btnWizToggleReady')) {
        ui.wizard.filterOnlyReady = !ui.wizard.filterOnlyReady;
        renderWizard();
        return;
      }
      const wizPick = target.closest('[data-wiz-pick-recipe]');
      if (wizPick) {
        ui.wizard.recipeId = wizPick.dataset.wizPickRecipe;
        ui.wizard.step = 2;
        ui.wizard.checkedSteps = {};
        renderWizard();
        return;
      }
      const wizVessel = target.closest('[data-wiz-vessel]');
      if (wizVessel) {
        ui.wizard.vesselId = wizVessel.dataset.wizVessel;
        renderWizard();
        return;
      }
      if (target.closest('#btnWizQtyMinus')) {
        ui.wizard.qty = Math.max(1, ui.wizard.qty - 1);
        renderWizard();
        return;
      }
      if (target.closest('#btnWizQtyPlus')) {
        ui.wizard.qty = Math.min(20, ui.wizard.qty + 1);
        renderWizard();
        return;
      }
      if (target.closest('#btnWizGoStep3')) {
        ui.wizard.step = 3;
        ui.wizard.checkedSteps = {};
        renderWizard();
        return;
      }
      if (target.closest('#btnWizBack1') || target.closest('#btnWizRestart')) {
        ui.wizard.step = 1;
        renderWizard();
        return;
      }
      if (target.closest('#btnWizBack2')) {
        ui.wizard.step = 2;
        renderWizard();
        return;
      }
      const wizStep = target.closest('[data-wiz-toggle-step]');
      if (wizStep) {
        const idx = wizStep.dataset.wizToggleStep;
        ui.wizard.checkedSteps[idx] = !ui.wizard.checkedSteps[idx];
        renderWizard();
        return;
      }
      if (target.closest('#btnWizDeductStock')) {
        const recipe = getRecipeById(ui.wizard.recipeId);
        const vessel = DATA.VESSELS.find((v) => v.id === ui.wizard.vesselId) || DATA.VESSELS[1];
        if (recipe) {
          const factor = vessel.factor * ui.wizard.qty;
          const ev = getActiveEvent();
          recipe.ingredients.forEach((req) => {
            const ing = getIngredientById(req.id);
            if (!ing) return;
            const curBottles = Number(ev.inventory[req.id]) || 0;
            if (curBottles > 0) {
              const usedBottles = (req.amount * factor) / ing.bottleSize;
              const rem = Math.max(0, Math.round((curBottles - usedBottles) * 4) / 4);
              if (rem <= 0) delete ev.inventory[req.id];
              else ev.inventory[req.id] = rem;
            }
          });
          persist();
          updateNavBadges();
          showToast('🥂 ¡Salud! Actualizamos tu stock en Mi Barra.');
        }
        return;
      }

      // PLANIFICADOR Y COMPRAS
      if (target.closest('#btnPeopleMinus')) {
        const ev = getActiveEvent();
        ev.planPeople = Math.max(1, (ev.planPeople || 8) - 1);
        persist();
        renderCompras();
        return;
      }
      if (target.closest('#btnPeoplePlus')) {
        const ev = getActiveEvent();
        ev.planPeople = Math.min(100, (ev.planPeople || 8) + 1);
        persist();
        renderCompras();
        return;
      }
      if (target.closest('#btnClearPlan')) {
        getActiveEvent().plan = {};
        persist();
        renderCompras();
        return;
      }
      const planDelta = target.closest('[data-plan-delta]');
      if (planDelta) {
        const ev = getActiveEvent();
        const rId = planDelta.dataset.planDelta;
        const d = parseInt(planDelta.dataset.delta, 10);
        const next = Math.max(0, (Number(ev.plan[rId]) || 0) + d);
        if (next <= 0) delete ev.plan[rId];
        else ev.plan[rId] = next;
        persist();
        renderCompras();
        return;
      }
      if (target.closest('#btnPushPlanToShop')) {
        const needs = calculatePlanShoppingNeeds().filter((n) => n.packsToBuy > 0);
        let added = 0;
        let updated = 0;
        needs.forEach((n) => {
          const wasNew = addItemToShoppingList({
            ingId: n.ing.id,
            name: n.ing.name,
            qtyText: `${n.packsToBuy} × ${n.ing.packLabel} (faltan ${formatIngredientAmount(n.deficit, n.ing.unit)})`
          });
          if (wasNew) added++;
          else updated++;
        });
        persist();
        ui.comprasSubtab = 'lista';
        renderCompras();
        showToast(`🛒 Lista actualizada: ${added} nuevos, ${updated} actualizados.`);
        return;
      }
      if (target.closest('#btnGoAssignList')) {
        ui.comprasSubtab = 'lista';
        renderCompras();
        return;
      }

      const shopClaim = target.closest('[data-shop-claim]');
      if (shopClaim && state.currentUser) {
        const item = getActiveEvent().shoppingList.find((i) => i.id === shopClaim.dataset.shopClaim);
        if (item) {
          item.assignedTo = state.currentUser.id;
          persist();
          renderCompras();
          showToast(`🐾 ¡Genial! Te asignaste "${item.name}"`);
        }
        return;
      }
      const shopDel = target.closest('[data-shop-del]');
      if (shopDel) {
        const ev = getActiveEvent();
        ev.shoppingList = ev.shoppingList.filter((i) => i.id !== shopDel.dataset.shopDel);
        persist();
        renderCompras();
        return;
      }

      if (target.closest('#btnCopyShopAll')) {
        const ev = getActiveEvent();
        const lines = [`🛒 Lista de Compras — ${ev.name}`];
        ev.shoppingList.forEach((it) => {
          const m = ev.members.find((x) => x.id === it.assignedTo);
          lines.push(`${it.bought ? '✅' : '⬜'} ${it.name} (${it.qtyText || '1 u.'}) — ${m ? m.name : 'Sin asignar'}`);
        });
        navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
        showToast('📋 Lista de compras copiada para pegar en WhatsApp');
        return;
      }

      const copyMem = target.closest('[data-copy-member]');
      if (copyMem) {
        const ev = getActiveEvent();
        const m = ev.members.find((x) => x.id === copyMem.dataset.copyMember);
        if (m) {
          const items = ev.shoppingList.filter((i) => i.assignedTo === m.id);
          const text = items.length === 0
            ? `${m.name}: todavía no tenés compras asignadas para ${ev.name}.`
            : `🐾 Lista de ${m.name} para ${ev.name}:\n` + items.map((i) => `${i.bought ? '✅' : '⬜'} ${i.name} (${i.qtyText || '1 u.'})`).join('\n');
          navigator.clipboard?.writeText(text).catch(() => {});
          showToast(`📋 Lista de ${m.name} copiada`);
        }
        return;
      }

      // MODALES: elegir mascota, dibujito receta, dibujito botella, login rápido, festividades
      const pickPet = target.closest('[data-pick-pet]');
      if (pickPet) {
        ui.selectedProfilePet = pickPet.dataset.pickPet;
        document.querySelectorAll('#profilePetGrid [data-pick-pet]').forEach((b) =>
          b.classList.toggle('selected', b.dataset.pickPet === ui.selectedProfilePet)
        );
        return;
      }
      const quickLogin = target.closest('[data-quick-login]');
      if (quickLogin) {
        const m = getActiveEvent().members.find((x) => x.id === quickLogin.dataset.quickLogin);
        if (m) {
          state.currentUser = { ...m };
          persist();
          renderHeaderProfile();
          if (ui.activeTab === 'compras') renderCompras();
          closeModal('modalProfile');
          showToast(`¡Hola de nuevo, ${m.name}! 🥂`);
        }
        return;
      }
      const pickRecArt = target.closest('[data-pick-recipe-art]');
      if (pickRecArt) {
        ui.selectedRecipeArt = pickRecArt.dataset.pickRecipeArt;
        document.querySelectorAll('#recipeArtPicker [data-pick-recipe-art]').forEach((b) =>
          b.classList.toggle('selected', b.dataset.pickRecipeArt === ui.selectedRecipeArt)
        );
        return;
      }
      const pickBotArt = target.closest('[data-pick-bottle-art]');
      if (pickBotArt) {
        ui.selectedBottleArt = pickBotArt.dataset.pickBottleArt;
        document.querySelectorAll('#bottleArtPicker [data-pick-bottle-art]').forEach((b) =>
          b.classList.toggle('selected', b.dataset.pickBottleArt === ui.selectedBottleArt)
        );
        return;
      }

      // Gestión de festividades guardadas
      const switchEv = target.closest('[data-switch-event]');
      if (switchEv) {
        state.activeEventId = switchEv.dataset.switchEvent;
        persist();
        closeModal('modalEvents');
        renderAll();
        showToast(`🗓️ Abriste "${getActiveEvent().name}"`);
        return;
      }
      const dupEv = target.closest('[data-dup-event]');
      if (dupEv) {
        const src = state.events.find((x) => x.id === dupEv.dataset.dupEvent);
        if (src) {
          const copy = JSON.parse(JSON.stringify(src));
          copy.id = STORAGE.uid('ev');
          copy.name = `${src.name} (copia)`;
          state.events.push(copy);
          state.activeEventId = copy.id;
          persist();
          openEventsModal();
          renderAll();
          showToast(`📄 Duplicamos "${src.name}"`);
        }
        return;
      }
      const delEv = target.closest('[data-del-event]');
      if (delEv) {
        const targetEv = state.events.find((x) => x.id === delEv.dataset.delEvent);
        if (!targetEv) return;
        if (!confirm(`¿Seguro/a que querés borrar permanentemente "${targetEv.name}"? Esta acción no se puede deshacer.`)) return;
        state.events = state.events.filter((x) => x.id !== targetEv.id);
        if (state.activeEventId === targetEv.id) {
          state.activeEventId = state.events[0].id;
        }
        persist();
        openEventsModal();
        renderAll();
        showToast(`🗑️ Eliminamos "${targetEv.name}"`);
        return;
      }
    });

    // DELEGACIÓN DE CHANGE Y SUBMIT EN SUBTABS DINÁMICOS DE COMPRAS
    document.addEventListener('change', (e) => {
      const toggle = e.target.closest('[data-shop-toggle]');
      if (toggle) {
        const item = getActiveEvent().shoppingList.find((i) => i.id === toggle.dataset.shopToggle);
        if (item) {
          item.bought = toggle.checked;
          persist();
          renderCompras();
        }
        return;
      }
      const assign = e.target.closest('[data-shop-assign]');
      if (assign) {
        const item = getActiveEvent().shoppingList.find((i) => i.id === assign.dataset.shopAssign);
        if (item) {
          item.assignedTo = assign.value || null;
          persist();
          renderCompras();
        }
      }
    });

    document.addEventListener('submit', (e) => {
      if (e.target.id === 'formAddShopItem') {
        e.preventDefault();
        const name = document.getElementById('newShopName').value.trim();
        const qtyText = document.getElementById('newShopQty').value.trim() || '1 unidad';
        const assignedTo = document.getElementById('newShopAssign').value || null;
        if (!name) return;
        addItemToShoppingList({ name, qtyText, assignedTo });
        persist();
        renderCompras();
        showToast(`🛒 Agregado: ${name}`);
        return;
      }

      if (e.target.id === 'formAddMember') {
        e.preventDefault();
        const name = document.getElementById('newMemberName').value.trim();
        const petId = document.getElementById('newMemberPet').value;
        if (!name) return;
        const ev = getActiveEvent();
        if (!ev.members.some((m) => m.name.toLowerCase() === name.toLowerCase())) {
          ev.members.push({ id: STORAGE.uid('mem'), name, petId });
          persist();
          renderCompras();
          showToast(`🐾 Sumamos a ${name} a la manada`);
        } else {
          showToast('Ya existe un integrante con ese nombre');
        }
        return;
      }

      const memQuick = e.target.closest('[data-member-quick-add]');
      if (memQuick) {
        e.preventDefault();
        const input = memQuick.querySelector('input');
        const name = input.value.trim();
        if (!name) return;
        addItemToShoppingList({
          name,
          qtyText: '1 unidad',
          assignedTo: memQuick.dataset.memberQuickAdd
        });
        persist();
        renderCompras();
        showToast(`🛒 Sumado a su lista individual`);
      }
    });
  }

  /* ---------- ARRANQUE (INCLUYE CARGA DE LINK COMPARTIDO #ev=...) ---------- */
  async function init() {
    bindEvents();

    const sharedEvent = await STORAGE.parseEventFromHash();
    if (sharedEvent) {
      const idx = state.events.findIndex((e) => e.id === sharedEvent.id);
      if (idx >= 0) {
        state.events[idx] = sharedEvent;
      } else {
        state.events.push(sharedEvent);
      }
      state.activeEventId = sharedEvent.id;
      persist();
      showToast(`🔗 ¡Abriste la festividad compartida "${sharedEvent.name}"!`);
    }

    renderAll();

    // Si es la primera vez que entra, ofrecer elegir nombre y mascota fácil
    if (!state.currentUser) {
      setTimeout(() => openProfileModal(), 350);
    }
  }

  init();
})();
