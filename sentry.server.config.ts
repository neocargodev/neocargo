// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

const environment = process.env.VERCEL_ENV || process.env.NODE_ENV || 'development';
const isProduction = environment === 'production';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  enabled: Boolean(process.env.SENTRY_DSN),
  environment,

  tracesSampleRate: isProduction ? 0.1 : 1,

  enableLogs: !isProduction,

  sendDefaultPii: false,
});
