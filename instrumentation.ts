/**
 * Next.js Instrumentation
 * This file runs when the Next.js server starts
 * Perfect place to setup global configurations like proxy
 */

export async function register() {
  // Import proxy configuration to set up global proxy
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./lib/proxy-config');
  }
}

