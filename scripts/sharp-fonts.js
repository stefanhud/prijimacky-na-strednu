/**
 * sharp's bundled fontconfig has no config file and finds no fonts at all (SVG text comes out in a
 * fallback face). Require this before sharp: it points fontconfig at the macOS font folders.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const config = path.join(os.tmpdir(), 'prijimacky-sharp-fonts.conf');
fs.writeFileSync(
  config,
  `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig>
  <dir>/System/Library/Fonts</dir><dir>/System/Library/Fonts/Supplemental</dir><dir>/Library/Fonts</dir>
  <cachedir>${path.join(os.tmpdir(), 'prijimacky-sharp-fontcache')}</cachedir></fontconfig>`,
);
process.env.FONTCONFIG_FILE = config;
