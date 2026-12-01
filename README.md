# BNS About page — "Class Of.." redesign

Static copy of brandnewschool.com/about (snapshot, Nov 2026) for prototyping
the **Class Of** section.

## Run locally
Use a local server (mask images don't load from file://):

    npx serve .          # or: python3 -m http.server

Type: Neue Haas Grotesk Display Pro loads from the copy installed on this Mac
(assets/fonts/fonts.css, via local()). Without it, Helvetica Neue is used.

## Structure
    index.html            the page; Class Of is a mount point marked with comments
    css/site.css          the live site's CSS (unchanged except fonts)
    css/overrides.css     replaces behaviour the site's JS used to provide
    js/site.js            nav show/hide, quote crossfade, marquee, inert links
    class-of/
      people.js           roster data (63 people)
      class-of.css        section styles; size/colour tokens at the top
      class-of.js         rendering + hover portrait behaviour (matches live)
      masks/              portrait mask shapes (stand-ins until fetched)
      portrait-placeholder.svg   grey portrait used on hover
    assets/img            grey placeholders, one per original image, same size
    assets/fonts          drop licensed Neue Haas files here (see README)

## Versions A/B/C (config panel)
A config panel in the top-right corner (bottom-right on phones; collapsible) switches the
Class Of section between versions, and for B toggles the sort controls between underlined
text labels and pill tags (Brand News filter style). Choices are kept in the URL, so
`?v=b&labels=pills` links straight to that setup.
Default (no link, nothing saved): B with pills — DEFAULT_VERSION / DEFAULT_LABELS in js/version-switcher.js.

    class-of/      A: current live design (hover portraits)
    class-of-b/    B: sortable roster (Alphabetical / Department / Studio / Leadership);
                      clicking a name opens a profile card with the Leadership card motion.
                      Replaces the page's Leadership section (hidden while B is shown);
                      executives are grouped as "Leadership", Remote people under New York
    class-of-c/    C: department mosaic. One picture tile per department, each tile's area
                      proportional to the department's head-count (treemap). Clicking one opens
                      a full-screen sheet of that department's people as masked portraits;
                      ← → step through departments. Tile pictures: DEPT_IMAGES in class-of-c.js.
                      (Formerly D; the old C card grid was removed. ?v=d links open C.)
    js/version-switcher.js, css/version-switcher.css   the config panel

## Notes
- Type falls back to Helvetica Neue (Mac/iOS) or Inter Tight (elsewhere).
- Hero video, leadership portraits, client logos, award icons and the
  Join Us flag animation are grey placeholders. Small UI control icons
  (play/pause, close) are kept.
- Services accordion doesn't expand (buttons are inert).
