import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { api } from '../src/services/api.js';
import { essential, optional, readPreferences, savePreferences } from '../src/services/preferences.js';

class Storage extends Map {
  get length() { return this.size; }
  key(i) { return [...this.keys()][i]; }
  getItem(k) { return this.get(k) ?? null; }
  setItem(k, v) { this.set(k, String(v)); }
  removeItem(k) { this.delete(k); }
}

const key = 'careerpilot_session_v2';
const reply = (body, status = 200) => Response.json(body, { status });
const login = (id = 1) => api.login({ id });
let calls;
beforeEach(() => {
  calls = [];
  globalThis.window = new EventTarget();
  window.localStorage = globalThis.localStorage = new Storage();
  window.sessionStorage = globalThis.sessionStorage = new Storage();
  globalThis.fetch = async (url, opts) => {
    calls.push([url, opts]);
    if (url.endsWith('/auth/login')) {
      const { id } = JSON.parse(opts.body);
      return reply({ token: 'test-' + id, user: { id, name: 'Synthetic' } });
    }
    return reply({});
  };
});
afterEach(() => api.logout());

test('privacy choices default to essential and persist across both controls', () => {
  assert.deepEqual(readPreferences(), essential);
  localStorage.setItem('careerpilot_cookie_prefs', JSON.stringify(optional));
  assert.deepEqual(readPreferences(), optional);
  assert.ok(savePreferences(essential));
  assert.equal(localStorage.getItem('careerpilot_cookie_prefs'), null);
  assert.deepEqual(readPreferences(), essential);
  assert.ok(savePreferences(optional));
  assert.deepEqual(readPreferences(), optional);
  localStorage.setItem('careerpilot_privacy_prefs', 'invalid');
  assert.deepEqual(readPreferences(), essential);
});

test('password change signs out after confirmation', async () => {
  await login();
  await assert.rejects(api.changePassword('old', 'new'), { status: 502 });
  assert.ok(api.getCurrentUser());
  globalThis.fetch = async () => reply({ status: 'password_changed' });
  await api.changePassword('old', 'new');
  assert.equal(api.getCurrentUser(), null);
});

test('deletion clears private state only after server confirmation', async () => {
  await login();
  sessionStorage.setItem('careerpilot_active_profile', 'private');
  globalThis.fetch = async () => reply({}, 403);
  await assert.rejects(api.deleteAccount('wrong', 'DELETE'), { status: 403 });
  assert.ok(sessionStorage.getItem(key));
  globalThis.fetch = async (url, options) => {
    assert.ok(url.endsWith('/auth/delete'));
    assert.deepEqual(JSON.parse(options.body), { password: 'synthetic', confirmation: 'DELETE' });
    return reply({ status: 'deleted' });
  };
  await api.deleteAccount('synthetic', 'DELETE');
  assert.equal(sessionStorage.length, 0);
  assert.equal(api.getCurrentUser(), null);
});

test('export requires a complete, uncached response', async () => {
  await login();
  await assert.rejects(api.exportAccount(), { status: 502 });
  const data = { profile: { email: 'test@example.invalid' }, reports: [], mentor_history: [] };
  globalThis.fetch = async (url, options) => {
    assert.ok(url.endsWith('/auth/export'));
    assert.equal(options.cache, 'no-store');
    return reply(data);
  };
  assert.deepEqual(await api.exportAccount(), data);
});

test('academic settings save only academic fields and reload from the server', async () => {
  await login();
  const academic = { board: 'cbse', stream: 'pcm', marks: 0 };
  globalThis.fetch = async (url, options) => {
    assert.ok(url.endsWith('/auth/profile'));
    assert.equal(options.headers.Authorization, 'Bearer test-1');
    if (options.method === 'POST') {
      assert.deepEqual(JSON.parse(options.body), academic);
      return reply({ academic });
    }
    assert.equal(options.cache, 'no-store');
    return reply({ name: 'Test', email: 'test@example.invalid', academic });
  };
  await api.saveProfile({ ...academic, user_id: 2 });
  assert.deepEqual((await api.getProfile()).academic, academic);
});

test('profile errors and missing confirmation reject the save', async () => {
  await login();
  const data = { board: 'state', stream: 'arts', marks: 90 };
  globalThis.fetch = async () => reply({}, 422);
  await assert.rejects(api.saveProfile(data), { status: 422 });
  globalThis.fetch = async () => reply({});
  await assert.rejects(api.saveProfile(data), { status: 502 });
  await assert.rejects(api.getProfile(), { status: 502 });
});

test('legacy data is removed without deleting preferences or unrelated keys', async () => {
  localStorage.setItem('careerpilot_token', 'old');
  localStorage.setItem('careerpilot_report_legacy', 'private');
  localStorage.setItem('careerpilot_privacy_consent', 'essential');
  sessionStorage.setItem('unrelated', 'keep');
  await api.restoreSession();
  assert.equal(api.isAuthenticated(), false);
  assert.equal(calls.length, 0);
  await login();
  assert.deepEqual([...localStorage.keys()], ['careerpilot_privacy_consent']);
  assert.ok(!sessionStorage.getItem(key).includes('Synthetic'));
  sessionStorage.setItem('careerpilot_assessment_draft_test', 'private');
  sessionStorage.setItem('careerpilot_active_profile', 'private');
  await api.logout();
  assert.deepEqual([...sessionStorage.keys()], ['unrelated']);
  assert.equal(calls.at(-1)[1].headers.Authorization, 'Bearer test-1');
});

test('activity cannot revive a stale tab', async () => {
  await login();
  const saved = JSON.parse(sessionStorage.getItem(key));
  sessionStorage.setItem(key, JSON.stringify({ ...saved, active: Date.now() - 3600001 }));
  api.recordActivity();
  assert.equal(api.getCurrentUser(), null);
  assert.equal(sessionStorage.getItem(key), null);
});

test('reloading validates identity on the server before accepting it', async () => {
  sessionStorage.setItem(key, JSON.stringify({ token: 'test', active: Date.now(), expires: Date.now()+60000 }));
  globalThis.fetch = async () => reply({ valid: true, user: { id: 3 } });
  assert.equal(api.isAuthenticated(), false);
  await api.restoreSession();
  assert.equal(api.getCurrentUser().id, 3);
});

for (const status of [200, 401]) {
  test('delayed response from previous account is discarded: ' + status, async () => {
    await login();
    sessionStorage.setItem('careerpilot_active_profile', 'private');
    const fake = globalThis.fetch;
    let finish;
    globalThis.fetch = () => new Promise(resolve => { finish = resolve; });
    const old = api.getReport('s');
    globalThis.fetch = fake;
    await login(2);
    finish(reply({ report: 'private' }, status));
    await assert.rejects(old, { status: 409 });
    assert.equal(api.getCurrentUser().id, 2);
    assert.equal(sessionStorage.getItem('careerpilot_active_profile'), null);
  });
}

test('current account 401 clears private state', async () => {
  await login();
  globalThis.fetch = async () => reply({}, 401);
  await assert.rejects(api.getReport('s'), { status: 401 });
  assert.equal(api.getCurrentUser(), null);
  assert.equal(sessionStorage.size, 0);
});
