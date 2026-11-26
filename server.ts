import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const getDirname = () => {
  if (typeof __dirname !== 'undefined') return __dirname;
  try {
    if (import.meta && import.meta.url) {
      return path.dirname(fileURLToPath(import.meta.url));
    }
  } catch {
    // ignore
  }
  return process.cwd();
};

const currentDir = getDirname();
const require = createRequire(import.meta.url || `file://${path.resolve(currentDir, 'server.ts')}`);

// 1. Try to load the pre-bundled production CommonJS bundle (built via npm run build)
const candidateBundles = [
  path.resolve(currentDir, 'dist/server.cjs'),
  path.resolve(process.cwd(), 'dist/server.cjs'),
  path.resolve(currentDir, 'dist/server.js'),
  path.resolve(process.cwd(), 'dist/server.js'),
  path.resolve(currentDir, 'server.cjs'),
  path.resolve(process.cwd(), 'server.cjs'),
];

let loaded = false;
for (const bundlePath of candidateBundles) {
  if (fs.existsSync(bundlePath)) {
    try {
      require(bundlePath);
      loaded = true;
      break;
    } catch (err) {
      console.warn(`[Bootstrap] Warning loading bundle at ${bundlePath}:`, err);
    }
  }
}

// 2. Fallback to server-entry TS/ESM module if not loaded from bundle
if (!loaded) {
  try {
    await import('./server/server-entry.ts');
    loaded = true;
  } catch (err) {
    console.error('[Bootstrap] Failed to load server-entry.ts dynamically:', err);
  }
}
