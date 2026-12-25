import { build, preview } from 'vite';
const options = {
  envFile: false,
  define: { 'import.meta.env.VITE_API_BASE_URL': JSON.stringify('/api') },
  build: { outDir: 'test-results/browser-build' },
  preview: { host: '127.0.0.1', port: 18931, strictPort: true,
    proxy: { '/api': { target: 'http://127.0.0.1:18932', rewrite: path => path.slice(4) } } },
};
await build(options);
await preview(options);
