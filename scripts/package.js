import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import AdmZip from 'adm-zip';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '../package.json'), 'utf8'));
const version = pkg.version;

const DIST_DIR = path.join(__dirname, '../dist');
const OUTPUT_ZIP = path.join(__dirname, `../codesync-v${version}.zip`);

console.log('Starting packaging process...');

// 1. Validate dist exists
if (!fs.existsSync(DIST_DIR)) {
  console.error('❌ ERROR: dist/ directory not found. Did you run `npm run build`?');
  process.exit(1);
}

// 2. Validate manifest exists in dist
if (!fs.existsSync(path.join(DIST_DIR, 'manifest.json'))) {
  console.error('❌ ERROR: manifest.json not found in dist/. Build may have failed.');
  process.exit(1);
}

// 3. Zip the dist folder
try {
  const zip = new AdmZip();
  zip.addLocalFolder(DIST_DIR);
  zip.writeZip(OUTPUT_ZIP);
  console.log(`✅ Success: Packaged extension into ${OUTPUT_ZIP}`);
} catch (e) {
  console.error('❌ ERROR: Failed to compress folder.', e);
  process.exit(1);
}
