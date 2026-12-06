// @ts-check
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  adapter: vercel(),
  env: {
    schema: {
      // Formularios propios (catastro de elencos y futuros formularios).
      // Se configuran en Vercel → Settings → Environment Variables, y en local en el archivo .env.
      FORMULARIOS_APPS_SCRIPT_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
      FORMULARIOS_SECRETO: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
