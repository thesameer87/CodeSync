import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Jimp from 'jimp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ICONS_DIR = path.join(__dirname, '../public/icons');

if (!fs.existsSync(ICONS_DIR)) {
  fs.mkdirSync(ICONS_DIR, { recursive: true });
}

async function createIcon(size) {
  return new Promise((resolve, reject) => {
    // Create a new image with a solid blue background
    new Jimp(size, size, '#0066FF', (err, image) => {
      if (err) return reject(err);
      
      // Load standard Jimp font
      Jimp.loadFont(Jimp.FONT_SANS_16_WHITE).then(font => {
        // We only draw text for the larger icons so it doesn't get squished
        if (size >= 32) {
          const text = 'CS';
          // Very basic centering
          const textWidth = Jimp.measureText(font, text);
          const textHeight = Jimp.measureTextHeight(font, text, size);
          image.print(
            font, 
            (size / 2) - (textWidth / 2),
            (size / 2) - (textHeight / 2),
            text
          );
        }
        
        const outputPath = path.join(ICONS_DIR, `icon${size}.png`);
        image.write(outputPath, () => {
          console.log(`Generated: icon${size}.png`);
          resolve();
        });
      }).catch(reject);
    });
  });
}

async function run() {
  try {
    console.log('Generating PNG icons for Chrome Web Store...');
    await createIcon(16);
    await createIcon(32);
    await createIcon(48);
    await createIcon(128);
    console.log('✅ All icons generated successfully.');
  } catch (e) {
    console.error('❌ Failed to generate icons:', e);
    process.exit(1);
  }
}

run();
