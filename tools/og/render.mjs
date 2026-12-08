// Renders tools/og/og-beta-launch.html to og-beta-launch.png (1200x630). Needs playwright: npx -y playwright install chromium.
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const dir = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto('file://' + path.join(dir, 'og-beta-launch.html'));
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: path.join(dir, '../../og-beta-launch.png') });
await b.close();
