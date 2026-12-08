/* Prototype tool: config panel for the Class Of section.
   - Employee cards (both versions): sets html[data-cob-card], named for where the bio goes.
     "below" = name, title, department, location and links to the right of the image, bio under
     both (the default); "beside" = those details under the image, bio beside them.
     class-of-a.css lays the card out from that, so switching needs no remount. Opens on "below"
     unless the link has ?card=beside; the last choice isn't remembered.
   - Version (A = roster, class-of-a/; B = department mosaic, class-of-b/): versions register
     themselves on window.CLASS_OF_VERSIONS as { label, mount(section) }. Each switch swaps in a
     fresh, empty <section> (dropping the old version's listeners) and mounts the chosen version.
   - A sort labels (Text / Pills): sets html[data-cob-labels]; class-of-a.css restyles the
     sort controls from that, so switching needs no remount.
   - A pills inline (checkbox, Pills only): sets html[data-cob-pills-inline], which moves the
     pills up to the right of the title.
   - A space between title and filters (slider, stacked Pills only): sets html
     --cob-pills-gap in rem. Untouched = the CSS defaults (the site's 3.2 / 4.27 / 6.4rem).
   - A text filter position (slider, Text labels only): sets html --cob-sort-drop.
     0 = level with the top of the title, 1 = default (on the title's baseline), up to 12.
   The current version is also set on html[data-class-of] (class-of-a.css uses it to hide the
   page's Leadership section in both versions). Choices are kept in the URL (?v=a&labels=pills), so a link opens straight to a
   setup; without ?v= the page opens on A. The panel sits in the bottom-left corner and
   collapses to a small "Config" pill (click the header); it opens upward from there.
   To add a version: create class-of-x/ registering CLASS_OF_VERSIONS.x, link its CSS and JS
   in index.html, and add its key to KEYS. */
(function () {
  const versions = window.CLASS_OF_VERSIONS || {};
  const KEYS = ['a', 'b'];
  const CARDS = [{ key: 'below', label: 'Bio below' }, { key: 'beside', label: 'Bio beside' }];
  const DEFAULT_CARD = 'below';
  const LABELS = [{ key: 'text', label: 'Text' }, { key: 'pills', label: 'Pills' }];
  // what a visit without ?v= shows: A with pill labels
  const DEFAULT_VERSION = 'a';
  const DEFAULT_LABELS = 'pills';
  // storage keys ending in -2: choices saved before an earlier default change are ignored once
  const STORE_LABELS = 'bns-class-of-b-labels-2';
  const STORE_OPEN = 'bns-class-of-config-open';
  const STORE_INLINE = 'bns-class-of-b-pills-inline';
  const STORE_GAP = 'bns-class-of-a-pills-gap'; // new key: values saved under the old 4.8rem default are ignored
  const GAP_DEFAULT = 6.4, GAP_MAX = 20;
  const STORE_DROP = 'bns-class-of-b-drop-2'; // -2: earlier saved positions are ignored once
  const DROP_DEFAULT = 1, DROP_MAX = 12;
  let section = document.querySelector('[data-class-of]');
  if (!section) return;

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };
  const params = new URLSearchParams(location.search);
  // ?v= uses the shown letters (a = roster, b = mosaic); ?v=c and ?v=d were the mosaic's old letters
  // opens on A (the roster) unless the link names a version; the last choice isn't remembered
  let current = [params.get('v'), DEFAULT_VERSION].find(v => v && versions[v]);
  let card = [params.get('card'), DEFAULT_CARD].find(v => CARDS.some(c => c.key === v));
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
      <span class="cfg__title">Config</span>
      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
    </button>
    <div class="cfg__body" id="cfg-body">
      <div class="cfg__row cfg__section" role="group" aria-labelledby="cfg-v">
        <span class="cfg__label" id="cfg-v">Current Class version</span>
        <div class="cfg__seg">
          ${KEYS.map(k => {
            const v = versions[k];
            return `<button type="button" class="cfg__btn" data-v="${k}" ${v ? '' : 'disabled'}
              title="${k.toUpperCase()}: ${v ? v.label : 'not built yet'}">${k.toUpperCase()}</button>`;
          }).join('')}
        </div>
        <span class="cfg__name" aria-live="polite"></span>
      </div>
      <div class="cfg__group cfg__row--a">
      <div class="cfg__row" role="group" aria-labelledby="cfg-l">
        <span class="cfg__label" id="cfg-l">Sort labels</span>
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
          <label class="cfg__label" for="cfg-gap">Space above filters</label>
          <button type="button" class="cfg__reset" data-reset="gap" title="Back to default">Reset</button>
        </div>
        <input type="range" class="cfg__range" id="cfg-gap" min="0" max="${GAP_MAX}" step="0.1">
      </div>
      <div class="cfg__row cfg__row--drop">
        <div class="cfg__row-head">
          <label class="cfg__label" for="cfg-drop">Text filter position</label>
          <button type="button" class="cfg__reset" title="Back to default">Reset</button>
        </div>
        <input type="range" class="cfg__range" id="cfg-drop" min="0" max="${DROP_MAX}" step="0.05" list="cfg-drop-marks">
        <datalist id="cfg-drop-marks"><option value="0"></option><option value="${DROP_DEFAULT}"></option></datalist>
      </div>
      </div>
      <div class="cfg__row cfg__section" role="group" aria-labelledby="cfg-card">
        <span class="cfg__label" id="cfg-card">Employee cards</span>
        <div class="cfg__seg">
          ${CARDS.map(c => `<button type="button" class="cfg__btn cfg__btn--wide" data-card="${c.key}">${c.label}</button>`).join('')}
        </div>
      </div>
    </div>`;
  document.body.append(ui);
  const vButtons = [...ui.querySelectorAll('[data-v]')];
  const cButtons = [...ui.querySelectorAll('[data-card]')];
  const lButtons = [...ui.querySelectorAll('[data-labels]')];
  const nameEl = ui.querySelector('.cfg__name');
  const toggle = ui.querySelector('.cfg__toggle');
  const aRow = ui.querySelector('.cfg__row--a');
  const dropRow = ui.querySelector('.cfg__row--drop');
  const inlineRow = ui.querySelector('.cfg__row--inline');
  const gapRow = ui.querySelector('.cfg__row--gap');
  const gapInput = ui.querySelector('#cfg-gap');
  const inlineInput = ui.querySelector('#cfg-inline');
  const dropInput = ui.querySelector('#cfg-drop');

  toggle.addEventListener('click', () => setOpen(!isOpen));
  vButtons.forEach(b => b.addEventListener('click', () => {
    if (b.disabled || b.dataset.v === current) return;
    select(b.dataset.v, true);
  }));
  cButtons.forEach(b => b.addEventListener('click', () => setCard(b.dataset.card)));
  lButtons.forEach(b => b.addEventListener('click', () => setLabels(b.dataset.labels)));
  inlineInput.addEventListener('change', () => setInline(inlineInput.checked));
  dropInput.addEventListener('input', () => setDrop(+dropInput.value));
  ui.querySelector('.cfg__row--drop .cfg__reset').addEventListener('click', () => setDrop(DROP_DEFAULT));
  gapInput.addEventListener('input', () => setGap(+gapInput.value));
  ui.querySelector('[data-reset="gap"]').addEventListener('click', () => setGap(GAP_DEFAULT));

  // the slider only does something for B with text labels
  function syncRows() {
    aRow.hidden = current !== 'a';
    dropRow.hidden = current !== 'a' || labels !== 'text';
    inlineRow.hidden = current !== 'a' || labels !== 'pills';
    gapRow.hidden = current !== 'a' || labels !== 'pills' || inline;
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
    if (card !== DEFAULT_CARD) url.searchParams.set('card', card);
    else url.searchParams.delete('card');
    if (current === 'a') url.searchParams.set('labels', labels);
    else url.searchParams.delete('labels');
    if (current === 'a' && labels === 'text' && drop !== DROP_DEFAULT) url.searchParams.set('drop', drop);
    else url.searchParams.delete('drop');
    if (current === 'a' && labels === 'pills' && inline) url.searchParams.set('inline', '1');
    else url.searchParams.delete('inline');
    if (current === 'a' && labels === 'pills' && !inline && gap !== GAP_DEFAULT) url.searchParams.set('gap', gap);
    else url.searchParams.delete('gap');
    history.replaceState(null, '', url);
  }

  function setCard(key) {
    card = key;
    document.documentElement.dataset.cobCard = key;
    cButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.card === key)));
    updateUrl();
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
  setDrop(drop);
  setGap(gap);
  setInline(inline);
  setLabels(labels);
  setCard(card);
  select(current, false);
})();
