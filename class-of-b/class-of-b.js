/* Class Of — version B: department mosaic over the roster.
   - one borderless picture tile per official department; each tile's AREA follows its
     head-count (a "squarified treemap"), with a floor (MIN_SIZE) so a small department is
     still a readable tile. On phones the tiles sit in a two-column grid instead.
   - on each tile: the head-count and the department name
   - clicking a tile filters version A's roster below the mosaic to that department; clicking
     it again (or Esc) shows everyone. Names open A's profile card in place.
   Data: class-of-a/people.js, grouped into departments by window.CLASS_OF_CARD (class-of-a.js),
   which also builds the roster lines and the card. Each tile shows one member's staff photo
   from brandnewschool.com (DEPT_IMAGES below), resized by the site's image service.
*/
(window.CLASS_OF_VERSIONS = window.CLASS_OF_VERSIONS || {}).b = {
  label: 'Department mosaic',
  mount(mount) {
    const data = window.CLASS_OF;
    const K = window.CLASS_OF_CARD;
    if (!data || !mount || !K) return;
    const { esc, deptsOf, DEPT_ORDER } = K;
    const PLACEHOLDER = 'class-of-a/portrait-placeholder.svg';
    // one member's photo per department, from the live site's staff photos
    const photo = file => 'https://www.brandnewschool.com/_next/image?url=' +
      encodeURIComponent('https://cms.brandnewschool.com/assets/staff/class-of/' + file) + '&w=1200&q=75';
    const DEPT_IMAGES = {
      'Leadership': photo('bns_garrett_braren-1_site.jpg'),
      'Creative & Design': photo('bns_jelly_wei-2_site.jpg'),
      'Motion & Content': photo('bns_hei_kuok_finals_3.jpg'),
      'Creative Tech': photo('bns_shayla_lee_1-site.png'),
      'Project Management': photo('bns_tiffany_tse_2.jpg'),
      'Marketing & Partnerships': photo('bns_gracie_gutierrez_2.jpg'),
      'Operations': photo('bns_amanda_collazo-3_site.jpg'),
    };

    // people sorted by name, grouped into the official departments; someone in two is in both
    const people = [...data.people].filter(p => p.name && p.role).sort((a, b) => a.name.localeCompare(b.name));
    const byDept = new Map();
    people.forEach(p => deptsOf(p).forEach(d => {
      if (!byDept.has(d)) byDept.set(d, []);
      byDept.get(d).push(p);
    }));
    const depts = [...byDept.keys()]
      .sort((a, b) => (DEPT_ORDER.indexOf(a) + 1 || 99) - (DEPT_ORDER.indexOf(b) + 1 || 99))
      .map(title => ({ title, people: byDept.get(title) }));

    // mosaic height as a share of its width, tablet and up (phones use bento())
    const shapeFor = w => (w < 1024 ? .5 : .32);
    const narrow = () => document.documentElement.clientWidth < 768;

    mount.classList.add('coc', 'cod', 'cob', 'container', 'spacer-xl');
    mount.innerHTML = `
      <div class="section_head_root__HtR3K coc__head">
        <div class="section_head_line__TwGZz"></div>
        <h2 class="section_head_title__TyGM4 coc__title">${esc(data.headline)}</h2>
      </div>
      <ul class="cod__mosaic">
        ${depts.map((d, i) => `
          <li class="cod__cell">
            <button type="button" class="coc__card cod__tile" data-dept="${i}" aria-pressed="false">
              <span class="coc__card-img"><img alt="" loading="lazy" src="${esc(DEPT_IMAGES[d.title] || PLACEHOLDER)}" onerror="this.onerror=null;this.src='${PLACEHOLDER}'"></span>
              <span class="coc__card-text">
                <span class="coc__count">${d.people.length}</span>
                <span class="coc__dept">${esc(d.title)}</span>
              </span>
            </button>
          </li>`).join('')}
      </ul>
      <div class="cob__list cod__list default-grid" aria-live="polite"></div>`;

    const mosaic = mount.querySelector('.cod__mosaic');
    const list = mount.querySelector('.cod__list');
    const cells = [...mosaic.querySelectorAll('.cod__cell')];
    const tiles = cells.map(c => c.querySelector('.cod__tile'));
    // count size follows head-count: √ so its visual weight tracks the tile's area
    const biggest = Math.max(...depts.map(d => d.people.length));
    let sel = -1;    // the selected department

    // Tile orders to try. Areas always stay proportional to head-count (with the floor); only the
    // packing order changes. Biggest-first, then fixed shuffles (seeded, so the same screen width
    // always gives the same mosaic).
    const MIN_SIZE = 7;
    const area = i => Math.max(depts[i].people.length, MIN_SIZE);
    const biggestFirst = depts.map((d, i) => i).sort((a, b) => area(b) - area(a) || a - b);
    const orders = [biggestFirst];
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let n = 0; n < 80; n++) {
      const o = [...biggestFirst];
      for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
      orders.push(o);
    }

    const measure = document.createElement('canvas').getContext('2d');
    const LABEL_LEADING = 1.2;   // .cod__tile .coc__dept line-height in class-of-b.css
    let needs = [], tileFit = null, maxCount = 160, gap = 0, inset = 16, labelPx = 20;

    // what each tile has to hold, at the current breakpoint's sizes
    function measureNeeds() {
      gap = parseFloat(getComputedStyle(mosaic).columnGap) || 0;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const css = getComputedStyle(mount);
      inset = parseFloat(css.getPropertyValue('--cod-inset')) * rem || 16;
      maxCount = parseFloat(css.getPropertyValue('--cod-count-max')) * rem || 160;
      labelPx = parseFloat(css.getPropertyValue('--cod-label')) * rem || 20;
      const labelStyle = getComputedStyle(cells[0].querySelector('.coc__dept'));
      const labelLH = labelPx * LABEL_LEADING;
      measure.font = `${labelStyle.fontWeight} ${labelPx}px ${labelStyle.fontFamily}`;
      needs = depts.map(d => ({
        word: Math.max(...d.title.split(/\s+/).map(w => measure.measureText(w).width)), // longest word
        line: measure.measureText(d.title).width,                                       // whole name on one line
        share: Math.sqrt(d.people.length / biggest),
        digits: String(d.people.length).length,
      }));
      // For a w × h tile: how short it falls of fitting its label (0 = fits), and the biggest
      // shared count scale it allows once the label and padding are taken out.
      tileFit = (i, w, h) => {
        const n = needs[i], inner = w - 2 * inset;
        const lines = Math.max(1, Math.ceil(n.line / Math.max(1, inner)));
        const roomH = h - 2 * inset - lines * labelLH - 8;
        return {
          short: Math.max(0, n.word - inner) + Math.max(0, labelLH * 2 - roomH),
          scale: Math.min(roomH / .9, inner / (.62 * n.digits)) / n.share,
        };
      };
    }

    // Pack every department into a W × H box. Lay out in a box one gap larger, then shrink each
    // tile by the gap: equal gutters, flush outer edges. Pick the order where every label fits (or
    // comes closest); among those, the one where the counts overall get closest to their ideal
    // sizes (√share × --cod-count-max), scored as a sum of logs so every cramped tile counts.
    function pack(W, H) {
      let best = null, bestShort = Infinity, bestRatio = -Infinity, order = null;
      orders.forEach(o => {
        const rects = squarify(o.map(area), W + gap, H + gap);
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
      return best.map((r, k) => ({ i: order[k], x: r.x, y: r.y, w: Math.max(0, r.w - gap), h: Math.max(0, r.h - gap) }));
    }

    // Phones: a two-column grid instead of the treemap (a treemap this narrow makes slivers).
    // Every department is a short half-width tile; an odd one out spans the row.
    function bento(W) {
      const colW = (W - gap) / 2;
      const rowH = Math.round(2 * inset + 2 * labelPx * LABEL_LEADING + 6); // a two-line label beside its count
      const out = [];
      let y = 0;
      for (let k = 0; k < biggestFirst.length; k += 2) {
        const pair = biggestFirst.slice(k, k + 2);
        if (pair.length === 1) out.push({ i: pair[0], x: 0, y, w: W, h: rowH });
        else pair.forEach((i, n) => out.push({ i, x: Math.round(n * (colW + gap)), y, w: Math.floor(colW), h: rowH }));
        y += rowH + gap;
      }
      return { rects: out, bottom: y - gap };
    }

    // each count: its ideal size, or as big as the tile allows
    const countFor = (i, w, h) => Math.max(0, Math.floor(Math.min(needs[i].share * maxCount, tileFit(i, w, h).scale * needs[i].share)));

    // Label size for a w × h tile, as a share of --cod-label: the longest word fits the width and
    // every line fits the height, so no label is ever cut off (never below 55%).
    function labelScale(i, w, h) {
      const n = needs[i], inner = Math.max(1, w - 2 * inset), room = Math.max(1, h - 2 * inset);
      let s = Math.min(1, inner / n.word);
      const lines = Math.max(1, Math.ceil((n.line * s) / inner));
      s = Math.min(s, room / (lines * labelPx * LABEL_LEADING));
      return Math.max(.55, s);
    }

    // Place the tiles and size their text, worked out from each tile's final size (tiles animate
    // there). Every tile gets the same label size (the one the tightest tile needs). Chips (phones):
    // count and label on one line, same size; otherwise the count sits above the label.
    function place(rects, chip) {
      const s = Math.min(...rects.map(r => labelScale(r.i, r.w, r.h)));
      rects.forEach(r => {
        const cell = cells[r.i];
        Object.assign(cell.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
        const count = chip ? Math.round(labelPx * s) : Math.max(Math.round(labelPx * s * 1.4), countFor(r.i, r.w, r.h));
        cell.classList.toggle('is-compact', chip);
        cell.style.setProperty('--cod-label-scale', s.toFixed(3));
        cell.style.setProperty('--cod-count', `${count}px`);
      });
    }

    function layout() {
      const W = mosaic.clientWidth;
      if (!W) return;
      measureNeeds();
      if (narrow()) {
        const g = bento(W);
        place(g.rects, true);
        mosaic.style.height = `${g.bottom}px`;
      } else {
        const H = Math.round(W * shapeFor(document.documentElement.clientWidth));
        place(pack(W, H), false);
        mosaic.style.height = `${H}px`;
      }
      cells.forEach((c, i) => {
        c.classList.toggle('is-selected', i === sel);
        c.classList.toggle('is-dim', sel >= 0 && i !== sel);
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
      const flush = () => {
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
        if (row.length && worst([...row, a], side) > worst(row, side)) flush();
        row.push(a);
      });
      if (row.length) flush();
      return out;
    }

    /* ---------- the roster below: all departments, or the selected one ---------- */
    const roster = K.roster();

    function select(i) {
      sel = i;
      tiles.forEach((t, k) => t.setAttribute('aria-pressed', String(k === i)));
      layout();
      renderList(true);
    }

    // two columns: all departments balanced (as in A's Department sort), or one department split in half
    function renderList(anim) {
      roster.reset();
      let cols;
      if (sel < 0) {
        const sizes = depts.map(d => d.people.length + 2);
        const total = sizes.reduce((a, b) => a + b, 0);
        let cut = 1, bestDiff = Infinity, run = 0;
        for (let i = 0; i < depts.length - 1; i++) {
          run += sizes[i];
          const diff = Math.max(run, total - run);
          if (diff < bestDiff) { bestDiff = diff; cut = i + 1; }
        }
        cols = [depts.slice(0, cut), depts.slice(cut)];
      } else {
        const d = depts[sel], half = Math.ceil(d.people.length / 2);
        cols = [[{ title: d.title, people: d.people.slice(0, half) }], [{ title: d.title, people: d.people.slice(half), hideTitle: true }]];
      }
      list.innerHTML = '';
      cols.forEach(gs => {
        const col = document.createElement('div');
        col.className = 'cob__col';
        gs.forEach(g => {
          if (!g.people.length) return;
          const el = document.createElement('div');
          el.className = 'cob__group';
          el.innerHTML = `<h3 class="cob__group-title typo-p2" ${g.hideTitle ? 'aria-hidden="true" style="visibility:hidden"' : ''}>${esc(g.title)}</h3><ul class="cob__people"></ul>`;
          const ul = el.querySelector('ul');
          g.people.forEach(p => ul.append(roster.renderPerson(p)));
          col.append(el);
        });
        list.append(col);
      });
      if (anim && !K.reduceMotion()) list.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: 'ease-out' });
    }

    // a tile click selects its department; clicking the selected one again (or Esc) clears it
    mosaic.addEventListener('click', e => {
      const t = e.target.closest('[data-dept]');
      if (!t) return;
      const i = Number(t.dataset.dept);
      select(sel === i ? -1 : i);
    });
    mosaic.addEventListener('keydown', e => {
      if (e.key === 'Escape' && sel >= 0) { e.preventDefault(); select(-1); }
    });

    renderList(false);
    layout();
    const ro = new ResizeObserver(() => {
      if (!mosaic.isConnected) return ro.disconnect(); // version switched away
      layout();
    });
    ro.observe(mosaic);
  },
};
