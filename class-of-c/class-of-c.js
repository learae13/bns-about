/* Class Of — version C: department mosaic.
   - one borderless picture card per department, laid out as an irregular mosaic: each
     department's tile AREA is proportional to its head-count (a "squarified treemap"),
     so Creative (10 people) is five times the size of Editorial (2)
   - the mosaic fills one rectangle; its shape follows the screen (wide on desktop,
     tall on phones) and the layout recomputes whenever the section is resized
   - on each tile: the department's head-count above the department name, both scaling
     with the tile (container query units)
   - clicking a tile opens a full-screen "department sheet" (native <dialog>):
       merlot background, big orange count + department title, then everyone in that
       department as a portrait cut into one of the brand mask shapes (same shapes as
       version A's hover portraits). Portraits pop in one after another.
       Previous / next arrows step through departments; Esc or × closes.
   Data: class-of/people.js (`dept`). Tile pictures are grey placeholders: set
   DEPT_IMAGES below to real files when they exist.
   (Was version D; the earlier C, a plain 2×5 card grid, was removed.)
*/
window.CLASS_OF_DEPTS = (() => {
  const PORTRAIT = 'class-of/portrait-placeholder.svg';
  const CARD_PLACEHOLDER = 'class-of/portrait-placeholder.svg';
  const DEPT_IMAGES = {
    // 'Design': 'assets/img/dept-design.jpg',
  };
  const MASKS = ['circle1', 'flower1', 'square1', 'cross1', 'flower2', 'square2', 'cross2', 'flower3', 'bars'];
  const DEPT_ORDER = ['Executive Leadership', 'Creative', 'Design', 'Motion & Animation', 'CG & VFX', 'Editorial',
    'Creative Technology', 'Production', 'Partnerships & Marketing', 'Operations'];
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const maskUrl = name => `url('class-of/masks/${name}.svg')`; // single quotes: used inside style="…"

  // people sorted by name, grouped into departments in DEPT_ORDER
  function groups(data) {
    const people = [...data.people].filter(p => p.name && p.role).sort((a, b) => a.name.localeCompare(b.name));
    const byDept = new Map();
    people.forEach(p => {
      const d = p.dept || 'Other';
      if (!byDept.has(d)) byDept.set(d, []);
      byDept.get(d).push(p);
    });
    const depts = [...byDept.keys()]
      .sort((a, b) => (DEPT_ORDER.indexOf(a) + 1 || 99) - (DEPT_ORDER.indexOf(b) + 1 || 99))
      .map(title => ({ title, people: byDept.get(title) }));
    return { people, depts };
  }

  // section heading: rule, then title
  const head = (data, people, depts) => `
    <div class="section_head_root__HtR3K coc__head">
      <div class="section_head_line__TwGZz"></div>
      <div class="coc__head-row">
        <h2 class="section_head_title__TyGM4 coc__title">${esc(data.headline)}</h2>
      </div>
    </div>`;

  // inside of a department card: picture, count, name. The button around it needs data-dept="<index>".
  const cardInner = d => `
    <span class="coc__card-img"><img alt="" loading="lazy" src="${esc(DEPT_IMAGES[d.title] || CARD_PLACEHOLDER)}"></span>
    <span class="coc__card-text">
      <span class="coc__count">${d.people.length}</span>
      <span class="coc__dept">${esc(d.title)}</span>
    </span>`;

  // adds the department sheet to `mount` and opens it from any [data-dept] button inside mount
  function attachSheet(mount, depts) {
    mount.insertAdjacentHTML('beforeend', `
      <dialog class="coc__sheet" aria-labelledby="coc-sheet-title">
        <div class="coc__sheet-inner container">
          <header class="coc__sheet-head">
            <div class="coc__sheet-heading">
              <span class="coc__sheet-count" aria-hidden="true"></span>
              <h3 class="coc__sheet-title" id="coc-sheet-title"></h3>
            </div>
            <div class="coc__sheet-nav">
              <button type="button" class="coc__nav" data-step="-1" aria-label="Previous department">
                <svg viewBox="0 0 26 26" fill="none" aria-hidden="true"><path d="M1.86 13h23.16M13.6 1.3 1.93 12.97 13.6 24.64" stroke="currentColor" stroke-width="2"/></svg>
              </button>
              <button type="button" class="coc__nav" data-step="1" aria-label="Next department">
                <svg viewBox="0 0 26 26" fill="none" aria-hidden="true"><path d="M24.14 13H.98M12.4 1.3 24.08 12.97 12.4 24.64" stroke="currentColor" stroke-width="2"/></svg>
              </button>
              <button type="button" class="coc__nav coc__close" aria-label="Close">
                <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 2l28 28M30 2L2 30" stroke="currentColor" stroke-width="2" fill="none"/></svg>
              </button>
            </div>
          </header>
          <ul class="coc__people"></ul>
        </div>
      </dialog>`);

    const sheet = mount.querySelector('.coc__sheet');
    const sheetCount = sheet.querySelector('.coc__sheet-count');
    const sheetTitle = sheet.querySelector('.coc__sheet-title');
    const peopleList = sheet.querySelector('.coc__people');
    let currentDept = -1, opener = null, closing = null; // closing = the running close animation

    function fill(i) {
      currentDept = (i + depts.length) % depts.length;
      const d = depts[currentDept];
      sheetCount.textContent = d.people.length;
      sheetTitle.textContent = d.title;
      sheetTitle.setAttribute('aria-label', `${d.title}, ${d.people.length} ${d.people.length === 1 ? 'person' : 'people'}`);
      peopleList.innerHTML = d.people.map((p, j) => {
        const m = (j + currentDept) % MASKS.length;
        return `
          <li class="coc__person" style="--i:${j}">
            <span class="coc__portrait" style="-webkit-mask-image:${maskUrl(MASKS[m])};mask-image:${maskUrl(MASKS[m])}">
              <img alt="" src="${PORTRAIT}" style="object-position:${esc(p.focus || '50% 50%')}">
            </span>
            <span class="coc__name">${esc(p.name)}</span>
            <span class="coc__role">${esc(p.role)}</span>
          </li>`;
      }).join('');
      sheet.scrollTop = 0;
    }

    function open(i, from) {
      // drop any close animation still running or held, or the sheet reopens invisible
      if (closing) { closing.onfinish = null; closing = null; }
      sheet.getAnimations().forEach(a => a.cancel());
      opener = from || null;
      fill(i);
      if (!sheet.open) sheet.showModal();
      document.documentElement.classList.add('coc-locked');
      if (!reduceMotion()) sheet.animate(
        [{ transform: 'translateY(6%)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)' });
      sheet.querySelector('.coc__close').focus();
    }

    function close() {
      if (!sheet.open || closing) return;
      const done = () => {
        sheet.close();
        // remove the held "faded out" state so the next open starts clean
        closing?.cancel();
        closing = null;
        document.documentElement.classList.remove('coc-locked');
        opener?.focus();
      };
      if (reduceMotion()) return done();
      closing = sheet.animate([{ opacity: 1 }, { transform: 'translateY(4%)', opacity: 0 }],
        { duration: 220, easing: 'cubic-bezier(.55,.085,.68,.53)', fill: 'forwards' });
      closing.onfinish = done;
    }

    function step(dir) {
      fill(currentDept + dir);
      opener = mount.querySelector(`[data-dept="${currentDept}"]`);
      if (!reduceMotion()) peopleList.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
    }

    mount.addEventListener('click', e => {
      const card = e.target.closest('[data-dept]');
      if (card && mount.contains(card) && !sheet.contains(card)) open(Number(card.dataset.dept), card);
    });
    sheet.querySelector('.coc__close').addEventListener('click', close);
    sheet.querySelectorAll('.coc__nav[data-step]').forEach(b =>
      b.addEventListener('click', () => step(Number(b.dataset.step))));
    sheet.addEventListener('cancel', e => { e.preventDefault(); close(); }); // Esc
    sheet.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
  }

  return { groups, head, cardInner, attachSheet, esc };
})();

(window.CLASS_OF_VERSIONS = window.CLASS_OF_VERSIONS || {}).c = {
  label: 'Department mosaic',
  mount(mount) {
    const data = window.CLASS_OF;
    const D = window.CLASS_OF_DEPTS;
    if (!data || !mount || !D) return;
    const { people, depts } = D.groups(data);

    // mosaic height as a share of its width, by screen width
    const shapeFor = w => (w < 768 ? 3 : w < 1024 ? .9 : .66);

    mount.classList.add('coc', 'cod', 'container', 'spacer-xl');
    mount.innerHTML = `
      ${D.head(data, people, depts)}
      <ul class="cod__mosaic">
        ${depts.map((d, i) => `
          <li class="cod__cell" data-cell="${i}">
            <button type="button" class="coc__card cod__tile" data-dept="${i}" aria-haspopup="dialog">${D.cardInner(d)}</button>
          </li>`).join('')}
      </ul>`;
    D.attachSheet(mount, depts);

    const mosaic = mount.querySelector('.cod__mosaic');
    const cells = [...mosaic.querySelectorAll('.cod__cell')];
    // count size follows head-count: √ so its visual weight tracks the tile's area
    const biggest = Math.max(...depts.map(d => d.people.length));

    // Tile orders to try. Areas always stay proportional to head-count; only the packing
    // order changes. Biggest-first is the classic order, the rest are fixed shuffles
    // (seeded, so the same screen width always gives the same mosaic).
    const sizeOf = i => depts[i].people.length;
    const biggestFirst = depts.map((d, i) => i).sort((a, b) => sizeOf(b) - sizeOf(a) || a - b);
    const orders = [biggestFirst];
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let n = 0; n < 80; n++) {
      const o = [...biggestFirst];
      for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
      orders.push(o);
    }

    const measure = document.createElement('canvas').getContext('2d');

    function layout() {
      const W = mosaic.clientWidth;
      if (!W) return;
      const gap = parseFloat(getComputedStyle(mosaic).columnGap) || 0;
      const H = Math.round(W * shapeFor(document.documentElement.clientWidth));
      mosaic.style.height = `${H}px`;

      // what each tile has to hold, at the current breakpoint's sizes
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const css = getComputedStyle(mount);
      const inset = parseFloat(css.getPropertyValue('--cod-inset')) * rem || 16;
      const maxCount = parseFloat(css.getPropertyValue('--cod-count-max')) * rem || 160;
      const labelStyle = getComputedStyle(cells[0].querySelector('.coc__dept'));
      const labelLH = parseFloat(labelStyle.lineHeight) || 24;
      measure.font = `${labelStyle.fontWeight} ${parseFloat(css.getPropertyValue('--cod-label')) * rem}px ${labelStyle.fontFamily}`;
      const needs = depts.map(d => ({
        word: Math.max(...d.title.split(/\s+/).map(w => measure.measureText(w).width)), // longest word
        line: measure.measureText(d.title).width,                                       // whole name on one line
        share: Math.sqrt(d.people.length / biggest),
        digits: String(d.people.length).length,
      }));
      // For a w × h tile: how short it falls of fitting its label (0 = fits), and the biggest
      // shared count scale it allows once the label and padding are taken out.
      const tileFit = (i, w, h) => {
        const n = needs[i], inner = w - 2 * inset;
        const lines = Math.max(1, Math.ceil(n.line / Math.max(1, inner)));
        const roomH = h - 2 * inset - lines * labelLH - 8;
        return {
          short: Math.max(0, n.word - inner) + Math.max(0, labelLH * 2 - roomH),
          scale: Math.min(roomH / .9, inner / (.62 * n.digits)) / n.share,
        };
      };

      // lay out in a box one gap larger, then shrink each tile by the gap: equal gutters, flush outer edges.
      // Pick the order where every label fits (or comes closest); among those, the one where the
      // counts overall get closest to their ideal sizes (ideal = √share × --cod-count-max).
      // Scored as a sum of logs, so every cramped tile counts, not just the worst one.
      let best = null, bestShort = Infinity, bestRatio = -Infinity, order = biggestFirst;
      orders.forEach(o => {
        const rects = squarify(o.map(sizeOf), W + gap, H + gap);
        let short = 0, ratio = 0;
        rects.forEach((r, k) => {
          const f = tileFit(o[k], r.w - gap, r.h - gap);
          short += f.short;
          ratio += Math.log(Math.max(.01, Math.min(1, f.scale / maxCount)));
        });
        if (short < bestShort - .5 || (Math.abs(short - bestShort) <= .5 && ratio > bestRatio)) {
          bestShort = short; bestRatio = ratio; best = rects; order = o;
        }
      });

      best.forEach((r, k) => {
        const i = order[k];
        const w = Math.max(0, r.w - gap), h = Math.max(0, r.h - gap);
        const cell = cells[i];
        Object.assign(cell.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${w}px`, height: `${h}px` });
        // each count: its ideal size, or as big as this tile allows if that's smaller.
        // Worked out from the tile's final size, not measured: tiles animate to their new size.
        const f = tileFit(i, w, h);
        const size = Math.min(needs[i].share * maxCount, f.scale * needs[i].share);
        cell.style.setProperty('--cod-count', `${Math.max(0, Math.floor(size))}px`);
      });
    }

    // squarified treemap (Bruls, Huizing & van Wijk): rows of tiles whose aspect ratios stay close to 1
    function squarify(values, w, h) {
      const total = values.reduce((a, b) => a + b, 0);
      const areas = values.map(v => (v / total) * w * h);
      const out = [];
      let x = 0, y = 0, row = [];
      const worst = (r, side) => {
        const s = r.reduce((a, b) => a + b, 0);
        return Math.max(...r.map(a => Math.max((side * side * a) / (s * s), (s * s) / (side * side * a))));
      };
      const place = () => {
        const s = row.reduce((a, b) => a + b, 0);
        if (w >= h) { // column on the left
          const cw = s / h;
          let yy = y;
          row.forEach(a => { out.push({ x, y: yy, w: cw, h: a / cw }); yy += a / cw; });
          x += cw; w -= cw;
        } else {      // row along the top
          const rh = s / w;
          let xx = x;
          row.forEach(a => { out.push({ x: xx, y, w: a / rh, h: rh }); xx += a / rh; });
          y += rh; h -= rh;
        }
        row = [];
      };
      areas.forEach(a => {
        const side = Math.min(w, h);
        if (row.length && worst([...row, a], side) > worst(row, side)) place();
        row.push(a);
      });
      if (row.length) place();
      return out;
    }

    layout();
    const ro = new ResizeObserver(() => {
      if (!mosaic.isConnected) return ro.disconnect(); // version switched away
      layout();
    });
    ro.observe(mosaic);
  },
};
