// Copies TEDI fonts into the theme and fixes the font URLs in css/theme.css.
// TEDI has `/fonts/...` hardcoded for Roboto, Sass can't change that.
// Safe to run more than once. --watch: keep fixing after each sass rebuild.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, watch, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const themeRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const coreFonts = resolve(themeRoot, 'node_modules/@tedi-design-system/core/fonts');
const themeFonts = resolve(themeRoot, 'fonts');
const cssDir = resolve(themeRoot, 'css');
const cssFile = resolve(cssDir, 'theme.css');
const publicBase = '/themes/custom/demo_theme/fonts/';

rmSync(themeFonts, { recursive: true, force: true });
mkdirSync(themeFonts, { recursive: true });
for (const file of readdirSync(coreFonts)) {
  cpSync(resolve(coreFonts, file), resolve(themeFonts, file));
}

function rewriteFontUrls() {
  let css;
  try {
    css = readFileSync(cssFile, 'utf8');
  } catch {
    return; // not there yet / sass still writing
  }
  // only touches url(/fonts/...), so fixed URLs stay as they are
  const fixed = css.replace(/url\((["']?)\/fonts\//g, `url($1${publicBase}`);
  if (fixed !== css) {
    writeFileSync(cssFile, fixed);
    console.log(`Rewrote /fonts/ -> ${publicBase} in css/theme.css`);
  }
}

rewriteFontUrls();

if (process.argv.includes('--watch')) {
  watch(cssDir, (_event, file) => file === 'theme.css' && rewriteFontUrls());
  console.log('Watching css/theme.css for font URLs…');
}
