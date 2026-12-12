import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  // Canonical origin. og/canonical URLs derive from this via Astro.site;
  // cloudflare.config.ts domains must stay in step if it ever changes.
  site: 'https://themed1c.com',
  // Fully static: every page is prerendered HTML served from the edge.
  // There are no on-demand server routes.
  output: 'static',
  adapter: cloudflare({
    imageService: 'compile',
  }),
  build: { format: 'directory' },
  security: {
    // Hash-based Content-Security-Policy, emitted as a <meta> tag on every
    // page. Astro hashes its own inline scripts/styles at build time, so
    // nothing inline runs unless Astro put it there. frame-ancestors can't
    // be set from a <meta> tag; that lives in public/_headers.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        'font-src https://fonts.gstatic.com',
        "connect-src 'self'",
        "form-action 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        'upgrade-insecure-requests',
      ],
      styleDirective: {
        resources: ["'self'", 'https://fonts.googleapis.com'],
      },
      // Cloudflare Web Analytics beacon, injected at the edge. Its data
      // posts to this site's /cdn-cgi/rum, already covered by connect-src.
      scriptDirective: {
        resources: ["'self'", 'https://static.cloudflareinsights.com'],
      },
    },
  },
});
