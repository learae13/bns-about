/* Prototype tool: config panel for the Class Of section.
   - Version (A/B/C): versions register themselves on window.CLASS_OF_VERSIONS as
     { label, mount(section) }. Each switch swaps in a fresh, empty <section> (dropping the
     old version's listeners) and mounts the chosen version into it.
   - B sort labels (Text / Pills): sets html[data-cob-labels]; class-of-b.css restyles the
     sort controls from that, so switching needs no remount.
   - B pills inline (checkbox, Pills only): sets html[data-cob-pills-inline], which moves the
     pills up to the right of the title.
   - B space between title and filters (slider, stacked Pills only): sets html
     --cob-pills-gap in rem. Untouched = the CSS defaults (4.8rem; 3.2rem on phones).
   - B text filter position (slider, Text labels only): sets html --cob-sort-drop.
     0 = level with the top of the title, 1 = default (on the title's baseline), up to 12.
   The current version is also set on html[data-class-of] (B uses it to hide the Leadership
   section). Choices are kept in the URL (?v=b&labels=pills), so a link opens straight to a
   setup, and remembered in this browser. The panel collapses to a small "Config" pill
   (click the header) and can be moved by dragging the header; double-click it to put it
   back in its corner. Its position is remembered in this browser.
   To add a version: create class-of-x/ registering CLASS_OF_VERSIONS.x, link its CSS and JS
   in index.html, and add its key to KEYS. */
(function () {
  const versions = window.CLASS_OF_VERSIONS || {};
  const KEYS = ['a', 'b', 'c'];
  const LABELS = [{ key: 'text', label: 'Text' }, { key: 'pills', label: 'Pills' }];
  // what a first visit shows: B with pill labels
  const DEFAULT_VERSION = 'b';
  const DEFAULT_LABELS = 'pills';
  // storage keys end in -2 so choices saved before B-with-pills became the default are ignored once
  const STORE = 'bns-class-of-version-2';
  const STORE_LABELS = 'bns-class-of-b-labels-2';
  const STORE_OPEN = 'bns-class-of-config-open';
  const STORE_POS = 'bns-class-of-config-pos';
  const STORE_INLINE = 'bns-class-of-b-pills-inline';
  const STORE_GAP = 'bns-class-of-b-pills-gap';
  const GAP_DEFAULT = 4.8, GAP_MAX = 20;
  const STORE_DROP = 'bns-class-of-b-drop-2'; // -2: earlier saved positions are ignored once
  const DROP_DEFAULT = 1, DROP_MAX = 12;
  let section = document.querySelector('[data-class-of]');
  if (!section) return;

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };
  const params = new URLSearchParams(location.search);
  // old links / saved choice: D (the mosaic) is now C
  const migrate = v => (v === 'd' ? 'c' : v);
  let current = [params.get('v'), store.get(STORE), DEFAULT_VERSION].map(migrate).find(v => v && versions[v]);
  let labels = [params.get('labels'), store.get(STORE_LABELS), DEFAULT_LABELS].find(v => LABELS.some(l => l.key === v));
  let isOpen = store.get(STORE_OPEN) !== '0';
  let inline = [params.get('inline'), store.get(STORE_INLINE), '0'].find(v => v === '0' || v === '1') === '1';
  const toGap = v => (v === null || v === '' || isNaN(+v) ? null : Math.min(GAP_MAX, Math.max(0, +v)));
  let gap = [toGap(params.get('gap')), toGap(store.get(STORE_GAP)), GAP_DEFAULT].find(v => v !== null);
  const toDrop = v => (v === null || v === '' || isNaN(+v) ? null : Math.min(DROP_MAX, Math.max(0, +v)));
  let drop = [toDrop(params.get('drop')), toDrop(store.get(STORE_DROP)), DROP_DEFAULT].find(v => v !== null);

  // ---------- UI ----------
  const ui = document.createElement('div');
  ui.className = 'cfg';
  ui.innerHTML = `
    <button type="button" class="cfg__toggle" aria-expanded="true" aria-controls="cfg-body">
      <span class="cfg__grip" aria-hidden="true"></span>
      <span class="cfg__title">Config</span>
      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
    </button>
    <div class="cfg__body" id="cfg-body">
      <div class="cfg__row" role="group" aria-labelledby="cfg-v">
        <span class="cfg__label" id="cfg-v">Class Of version</span>
        <div class="cfg__seg">
          ${KEYS.map(k => {
            const v = versions[k];
            return `<button type="button" class="cfg__btn" data-v="${k}" ${v ? '' : 'disabled'}
              title="${v ? `${k.toUpperCase()}: ${v.label}` : `${k.toUpperCase()}: not built yet`}">${k.toUpperCase()}</button>`;
          }).join('')}
        </div>
        <span class="cfg__name" aria-live="polite"></span>
      </div>
      <div class="cfg__row cfg__row--b" role="group" aria-labelledby="cfg-l">
        <span class="cfg__label" id="cfg-l">B · Sort labels</span>
        <div class="cfg__seg">
          ${LABELS.map(l => `<button type="button" class="cfg__btn cfg__btn--wide" data-labels="${l.key}">${l.label}</button>`).join('')}
        </div>
      </div>
      <label class="cfg__check cfg__row--inline">
        <input type="checkbox" id="cfg-inline">
        <span>Pills inline with header</span>
      </label>
      <div class="cfg__row cfg__row--gap">
        <div class="cfg__row-head">
          <label class="cfg__label" for="cfg-gap">B · Space above filters</label>
          <button type="button" class="cfg__reset" data-reset="gap" title="Back to default">Reset</button>
        </div>
        <input type="range" class="cfg__range" id="cfg-gap" min="0" max="${GAP_MAX}" step="0.1">
      </div>
      <div class="cfg__row cfg__row--drop">
        <div class="cfg__row-head">
          <label class="cfg__label" for="cfg-drop">B · Text filter position</label>
          <button type="button" class="cfg__reset" title="Back to default">Reset</button>
        </div>
        <input type="range" class="cfg__range" id="cfg-drop" min="0" max="${DROP_MAX}" step="0.05" list="cfg-drop-marks">
        <datalist id="cfg-drop-marks"><option value="0"></option><option value="${DROP_DEFAULT}"></option></datalist>
      </div>
    </div>`;
  document.body.append(ui);
  const vButtons = [...ui.querySelectorAll('[data-v]')];
  const lButtons = [...ui.querySelectorAll('[data-labels]')];
  const nameEl = ui.querySelector('.cfg__name');
  const toggle = ui.querySelector('.cfg__toggle');
  const bRow = ui.querySelector('.cfg__row--b');
  const dropRow = ui.querySelector('.cfg__row--drop');
  const inlineRow = ui.querySelector('.cfg__row--inline');
  const gapRow = ui.querySelector('.cfg__row--gap');
  const gapInput = ui.querySelector('#cfg-gap');
  const inlineInput = ui.querySelector('#cfg-inline');
  const dropInput = ui.querySelector('#cfg-drop');

  // ---------- drag to move (header); a click without movement still collapses ----------
  let dragged = false;
  function place(x, y) {
    const r = ui.getBoundingClientRect();
    x = Math.min(Math.max(8, x), innerWidth - r.width - 8);
    y = Math.min(Math.max(8, y), innerHeight - Math.min(r.height, 44) - 8);
    Object.assign(ui.style, { left: `${x}px`, top: `${y}px`, right: 'auto', bottom: 'auto' });
    return { x, y };
  }
  function savedPos() { try { return JSON.parse(store.get(STORE_POS)); } catch { return null; } }
  toggle.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const r = ui.getBoundingClientRect();
    const dx = e.clientX - r.left, dy = e.clientY - r.top, sx = e.clientX, sy = e.clientY;
    dragged = false;
    toggle.setPointerCapture(e.pointerId);
    const move = ev => {
      if (!dragged && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 4) return;
      dragged = true;
      ui.classList.add('is-dragging');
      place(ev.clientX - dx, ev.clientY - dy);
    };
    const up = () => {
      toggle.removeEventListener('pointermove', move);
      toggle.removeEventListener('pointerup', up);
      toggle.removeEventListener('pointercancel', up);
      ui.classList.remove('is-dragging');
      if (dragged) {
        const r2 = ui.getBoundingClientRect();
        store.set(STORE_POS, JSON.stringify({ x: r2.left, y: r2.top }));
      }
    };
    toggle.addEventListener('pointermove', move);
    toggle.addEventListener('pointerup', up);
    toggle.addEventListener('pointercancel', up);
  });
  toggle.addEventListener('dblclick', () => {
    ['left', 'top', 'right', 'bottom'].forEach(k => ui.style.removeProperty(k));
    try { localStorage.removeItem(STORE_POS); } catch { /* private mode */ }
  });
  // keep it on screen when the window shrinks
  addEventListener('resize', () => { if (ui.style.left) place(parseFloat(ui.style.left), parseFloat(ui.style.top)); });

  toggle.addEventListener('click', () => {
    if (dragged) { dragged = false; return; } // end of a drag, not a click
    setOpen(!isOpen);
  });
  vButtons.forEach(b => b.addEventListener('click', () => {
    if (b.disabled || b.dataset.v === current) return;
    select(b.dataset.v, true);
  }));
  lButtons.forEach(b => b.addEventListener('click', () => setLabels(b.dataset.labels)));
  inlineInput.addEventListener('change', () => setInline(inlineInput.checked));
  dropInput.addEventListener('input', () => setDrop(+dropInput.value));
  ui.querySelector('.cfg__row--drop .cfg__reset').addEventListener('click', () => setDrop(DROP_DEFAULT));
  gapInput.addEventListener('input', () => setGap(+gapInput.value));
  ui.querySelector('[data-reset="gap"]').addEventListener('click', () => setGap(GAP_DEFAULT));

  // the slider only does something for B with text labels
  function syncRows() {
    bRow.hidden = current !== 'b';
    dropRow.hidden = current !== 'b' || labels !== 'text';
    inlineRow.hidden = current !== 'b' || labels !== 'pills';
    gapRow.hidden = current !== 'b' || labels !== 'pills' || inline;
  }

  function setGap(v) {
    gap = Math.round(v * 10) / 10;
    gapInput.value = gap;
    document.documentElement.style.setProperty('--cob-pills-gap', `${gap}rem`);
    // default = the CSS values untouched (which also differ on phones)
    if (gap === GAP_DEFAULT) delete document.documentElement.dataset.cobPillsGap;
    else document.documentElement.dataset.cobPillsGap = '';
    store.set(STORE_GAP, String(gap));
    updateUrl();
  }

  function setInline(on) {
    inline = on;
    inlineInput.checked = on;
    if (on) document.documentElement.dataset.cobPillsInline = '';
    else delete document.documentElement.dataset.cobPillsInline;
    store.set(STORE_INLINE, on ? '1' : '0');
    syncRows();
    updateUrl();
  }

  function setDrop(v) {
    drop = Math.round(v * 100) / 100;
    dropInput.value = drop;
    document.documentElement.style.setProperty('--cob-sort-drop', drop);
    // default = the original baseline layout, untouched (see class-of-b.css)
    if (drop === DROP_DEFAULT) delete document.documentElement.dataset.cobDrop;
    else document.documentElement.dataset.cobDrop = '';
    store.set(STORE_DROP, String(drop));
    updateUrl();
  }

  function setOpen(open) {
    isOpen = open;
    ui.classList.toggle('is-collapsed', !open);
    toggle.setAttribute('aria-expanded', String(open));
    store.set(STORE_OPEN, open ? '1' : '0');
  }

  function updateUrl() {
    const url = new URL(location.href);
    url.searchParams.set('v', current);
    if (current === 'b') url.searchParams.set('labels', labels);
    else url.searchParams.delete('labels');
    if (current === 'b' && labels === 'text' && drop !== DROP_DEFAULT) url.searchParams.set('drop', drop);
    else url.searchParams.delete('drop');
    if (current === 'b' && labels === 'pills' && inline) url.searchParams.set('inline', '1');
    else url.searchParams.delete('inline');
    if (current === 'b' && labels === 'pills' && !inline && gap !== GAP_DEFAULT) url.searchParams.set('gap', gap);
    else url.searchParams.delete('gap');
    history.replaceState(null, '', url);
  }

  function setLabels(key) {
    labels = key;
    document.documentElement.dataset.cobLabels = key;
    lButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.labels === key)));
    store.set(STORE_LABELS, key);
    syncRows();
    updateUrl();
  }

  function select(key, fromClick) {
    current = key;
    document.documentElement.dataset.classOf = key;
    const fresh = document.createElement('section');
    for (const { name, value } of section.attributes) {
      if (name !== 'class') fresh.setAttribute(name, value);
    }
    section.replaceWith(fresh);
    section = fresh;
    versions[key].mount(fresh);

    vButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === key)));
    nameEl.textContent = versions[key].label;
    syncRows();
    store.set(STORE, key);
    updateUrl();

    // bring the section into view when switching from elsewhere on the page
    if (fromClick) {
      const r = fresh.getBoundingClientRect();
      if (r.top > innerHeight * 0.75 || r.bottom < 120) {
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        scrollTo({ top: scrollY + r.top - 120, behavior: reduce ? 'auto' : 'smooth' });
      }
    }
  }

  setOpen(isOpen);
  const pos = savedPos();
  if (pos) place(pos.x, pos.y);
  setDrop(drop);
  setGap(gap);
  setInline(inline);
  setLabels(labels);
  select(current, false);
})();
