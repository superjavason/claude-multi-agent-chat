/**
 * Proxy configuration module
 * This module should be imported at the very beginning of the application
 */
import { ProxyAgent, setGlobalDispatcher } from 'undici';
import dotenv from 'dotenv';

// Load environment variables for development
if (process.env.NODE_ENV !== 'production') {
  dotenv.config();
}

// Setup proxy agent if proxy is configured
const proxy =
  process.env.HTTPS_PROXY ||
  process.env.https_proxy ||
  process.env.HTTP_PROXY ||
  process.env.http_proxy;

if (proxy) {
  const dispatcher = new ProxyAgent(proxy);
  setGlobalDispatcher(dispatcher);
  console.log(`🌐 Using proxy: ${proxy}`);
} else {
  console.log('ℹ️  No proxy configured, using direct connection');
}

export { proxy };

