import { cpSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(root, 'dist');

cpSync(resolve(root, 'media'), resolve(output, 'media'), { recursive: true });

for (const file of readdirSync(root).filter((name) =>
    name.endsWith('.js') && name !== 'config.js' && name !== 'vite.config.js'
)) {
    cpSync(resolve(root, file), resolve(output, file));
}
