const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

process.chdir(__dirname);
const threeVersion = JSON.parse(fs.readFileSync(path.join(path.dirname(require.resolve('three')), '../package.json'))).version;
if (esbuild.version !== '0.25.12' || threeVersion !== '0.182.0') {
  throw new Error('Run npm ci to install esbuild 0.25.12 and three 0.182.0.');
}
const bundle = esbuild.buildSync({
  entryPoints: ['src/tools/first-scroll/main.js'],
  bundle: true,
  minify: true,
  write: false,
  outfile: 'vendor/islet.js',
  loader: { '.png': 'dataurl', '.jpg': 'dataurl', '.glb': 'binary' }
}).outputFiles[0].text;
// The final release applies ES2020 compatibility after bundling.
fs.writeFileSync('vendor/islet.js', esbuild.transformSync(bundle, {
  minify: true,
  target: 'es2020'
}).code);
