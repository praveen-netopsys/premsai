import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';
import { getNightDates } from '../src/modules/inventory/repository.js';
import { requireRoles } from '../src/middleware/auth.js';

test('Health endpoint returns 200 and Seaesta API status', async () => {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  const res = await fetch(`http://localhost:${port}/api/v1/health`);
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.data.service, 'seaesta-backend');

  await new Promise((resolve) => server.close(resolve));
});

test('Protected admin route rejects unauthenticated requests with 401', async () => {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  const res = await fetch(`http://localhost:${port}/api/v1/cms/dashboard`);
  const body = await res.json();

  assert.equal(res.status, 401);
  assert.equal(body.success, false);

  await new Promise((resolve) => server.close(resolve));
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
