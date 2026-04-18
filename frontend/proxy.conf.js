'use strict';

/*
 * API proxy configuration for Angular dev server.
 * Proxies /fineract-provider requests to the Fineract backend,
 * avoiding CORS issues during local development.
 *
 * Default target is sandbox backend for quick local UI testing.
 * Override target example:
 * FINERACT_API_URL=https://localhost:8443 npx ng serve
 */
const target = process.env.FINERACT_API_URL || 'https://sandbox.mifos.community';

module.exports = {
  '/fineract-provider': {
    target,
    changeOrigin: true,
    secure: false,
    logLevel: 'debug'
  }
};
