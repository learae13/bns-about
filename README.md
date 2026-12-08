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

## Versions A/B (config panel)
A config panel in the bottom-left corner (collapsible; opens upward) switches the
Class Of section between two versions, and for A toggles the sort controls between underlined
text labels and pill tags (Brand News filter style). Choices are kept in the URL, so
`?v=a&labels=pills` links straight to that setup. Without `?v=` the page always opens on A
(with pills) — DEFAULT_VERSION / DEFAULT_LABELS in js/version-switcher.js.
The panel letters differ from the folder letters (keys inside the code and CSS stay b / c):

    class-of/      not offered: the current live design (hover portraits). Its people.js
                      is the roster data both versions read.
    class-of-b/    A: sortable roster (Alphabetical / Department / Studio / Leadership);
                      clicking a name opens a profile card with the Leadership card motion.
                      Replaces the page's Leadership section (hidden while A is shown);
                      everyone in that section is listed under "Leadership", Remote people
                      under New York
    class-of-c/    B: department mosaic. One picture tile per official department (as A),
                      each tile's area following the department's head-count (treemap, with a
                      minimum so small departments stay readable). A tile click filters A's
                      roster below the mosaic; names open A's card in place; click the
                      tile again (or Esc) for everyone.
                      Earlier layouts, links only (no config button):
                        ?layout=expand  the tile grows inside the mosaic and lists its
                                        people; a name opens A's card in that panel
                        ?layout=sheet   full-screen sheet of masked portraits
                      A's card code is shared: window.CLASS_OF_CARD in class-of-b.js.
                      Tile pictures: DEPT_IMAGES in class-of-c.js.
                      (Formerly C, and D before that: ?v=c and ?v=d links open it.)
    js/version-switcher.js, css/version-switcher.css   the config panel

## Notes
- Type falls back to Helvetica Neue (Mac/iOS) or Inter Tight (elsewhere).
- Hero video, leadership portraits, client logos, award icons and the
  Join Us flag animation are grey placeholders. Small UI control icons
  (play/pause, close) are kept.
- Services accordion doesn't expand (buttons are inert).
