# Demo theme (code sample)

A custom Drupal 11 theme from a real project, anonymised so it can be shared.
I worked on that project as the theme developer.

## Where to look

| Path | What is there |
| --- | --- |
| `components/` | Single-directory components: cards and the inner page hero, with typed props and slots |
| `js/demo-theme.js` | Vanilla JS: mobile menu with focus handling, dropdowns, category filter that keeps its state in the URL |
| `scss/` | Sass split by region, block, paragraph and view, built on design tokens |
| `templates/` | Twig overrides that map nodes, paragraphs and views to the components |
| `demo_theme.theme` | Preprocess functions |
| `demo_theme.libraries.yml` | A small library per feature, attached only where it is used |

Accessibility work to look for: skip link, landmarks and headings, keyboard
operation of the menu, focus return on close, `inert` background, status
messages and reduced motion support.

## What was removed or changed (NDA)

- Client and project names. The theme's machine name, CSS and JS prefixes were renamed.
- Logo, favicons, web manifest and photos. Simple SVG placeholders replace the logo and photos.
- Postal address, phone numbers, email addresses and links to client services.
- Client texts. Service categories, their slugs and some icons are now generic examples.
- Translation files. Interface strings are now in English, and the language list is an example.
- Git history, site configuration, database, content and custom modules.

Apart from this, a few class names were tidied up. The layout, component
structure and logic are unchanged.

## Limits

- This is not an installable site. The templates expect content types, fields,
  paragraphs, views and blocks that are not included.
- Site search and the newsletter form were front-end prototypes, with no backend.
- Category term IDs are mapped in `demo_theme.theme`, so they depend on site content.

## Build

```bash
npm ci
npm run build
npm run lint
```

Compiled CSS is included. The font URLs assume `/themes/custom/demo_theme`.

The design tokens come from the public npm package `@tedi-design-system/core`.
Font licences are in `fonts/`.
