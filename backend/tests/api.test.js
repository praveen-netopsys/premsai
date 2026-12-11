import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from '../src/app.js';
import { getNightDates } from '../src/modules/inventory/repository.js';
import { requireRoles } from '../src/middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistDir = path.resolve(__dirname, '../../frontend/dist');

async function withServer(fn) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  try {
    await fn(`http://localhost:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('Health endpoint returns 200 and Seaesta API status', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/v1/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.service, 'seaesta-backend');
  });
});

test('Unknown API route returns 404 JSON instead of React HTML', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/v1/non-existent-endpoint`);
    const body = await res.json();

    assert.equal(res.status, 404);
    assert.equal(body.success, false);
    assert.equal(body.message, 'API route not found');
  });
});

test('Protected admin route rejects unauthenticated requests with 401', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/v1/cms/dashboard`);
    const body = await res.json();

    assert.equal(res.status, 401);
    assert.equal(body.success, false);
  });
});

test('Express serves frontend index.html, built JS/CSS assets, images, SPA fallback, and 404 for missing assets', async () => {
  const indexExists = fs.existsSync(path.join(frontendDistDir, 'index.html'));
  assert.equal(indexExists, true, 'frontend/dist/index.html must exist before running deployment tests');

  const assetFiles = fs.readdirSync(path.join(frontendDistDir, 'assets'));
  const jsFile = assetFiles.find((f) => f.endsWith('.js'));
  const cssFile = assetFiles.find((f) => f.endsWith('.css'));
  assert.ok(jsFile, 'Built JS bundle must exist in frontend/dist/assets');
  assert.ok(cssFile, 'Built CSS bundle must exist in frontend/dist/assets');

  await withServer(async (baseUrl) => {
    // 1. Root HTML
    const homeRes = await fetch(`${baseUrl}/`);
    const homeHtml = await homeRes.text();
    assert.equal(homeRes.status, 200);
    assert.match(homeRes.headers.get('content-type') || '', /text\/html/);
    assert.match(homeHtml, /<div id="root"><\/div>/);

    // 2. Built JS asset
    const jsRes = await fetch(`${baseUrl}/assets/${jsFile}`);
    assert.equal(jsRes.status, 200);
    assert.match(jsRes.headers.get('content-type') || '', /javascript/);

    // 3. Built CSS asset
    const cssRes = await fetch(`${baseUrl}/assets/${cssFile}`);
    assert.equal(cssRes.status, 200);
    assert.match(cssRes.headers.get('content-type') || '', /text\/css/);

    // 4. Public image
    const imgRes = await fetch(`${baseUrl}/images/araku.jpg`);
    assert.equal(imgRes.status, 200);
    assert.match(imgRes.headers.get('content-type') || '', /image\/jpeg/);

    // 5. Missing asset returns 404, not index.html
    const missingRes = await fetch(`${baseUrl}/assets/missing-does-not-exist.js`);
    assert.equal(missingRes.status, 404);

    // 6. React SPA route falls back to index.html
    const spaRes = await fetch(`${baseUrl}/stays/seaesta-cliffside-resort-vizag`);
    const spaHtml = await spaRes.text();
    assert.equal(spaRes.status, 200);
    assert.match(spaRes.headers.get('content-type') || '', /text\/html/);
    assert.match(spaHtml, /<div id="root"><\/div>/);
  });
});

test('getNightDates returns exact night count between check-in and check-out', () => {
  const nights = getNightDates('2026-12-10', '2026-12-13');
  assert.equal(nights.length, 3);
  assert.equal(nights[0].toISOString().slice(0, 10), '2026-12-10');
  assert.equal(nights[2].toISOString().slice(0, 10), '2026-12-12');
});

test('requireRoles enforces RBAC and blocks CUSTOMER from ADMIN routes', () => {
  const middleware = requireRoles('ADMIN', 'FINANCE');
  let capturedError = null;
  middleware({ user: { roleCode: 'CUSTOMER' } }, {}, (err) => {
    capturedError = err;
  });
  assert.ok(capturedError);
  assert.equal(capturedError.statusCode, 403);

  let superAdminErr = null;
  middleware({ user: { roleCode: 'SUPER_ADMIN' } }, {}, (err) => {
    superAdminErr = err;
  });
  assert.equal(superAdminErr, undefined);
});
