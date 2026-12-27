import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));
const pages = Object.fromEntries(
    readdirSync(root)
        .filter((file) => file.endsWith('.html'))
        .map((file) => [file.slice(0, -5), resolve(root, file)])
);

// Mirror vercel.json locally: /events -> events.html, /cakes/custom-cake -> cakes.html
const pageRewrites = { '/cakes/custom-cake': '/cakes.html' };
function cleanUrls() {
    const rewrite = (req, _res, next) => {
        const [path, query = ''] = req.url.split('?');
        const clean = path.replace(/\/+$/, '') || '/';
        let target = pageRewrites[clean];
        if (!target && clean !== '/' && !clean.includes('.') && pages[clean.slice(1)]) {
            target = `${clean}.html`;
        }
        if (target) req.url = target + (query ? `?${query}` : '');
        next();
    };
    return {
        name: 'clean-urls',
        configureServer(server) { server.middlewares.use(rewrite); },
        configurePreviewServer(server) { server.middlewares.use(rewrite); }
    };
}

export default defineConfig({
    plugins: [cleanUrls()],
    build: {
        rollupOptions: {
            input: pages
        }
    }
});
