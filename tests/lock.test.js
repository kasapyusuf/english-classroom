const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const { webcrypto } = require('node:crypto');

const source = readFileSync(join(__dirname, '../js/core/security.js'), 'utf8');
const key = 'englishClassroom_pin';

function createApp(crypto = webcrypto) {
    const store = new Map();
    const localStorage = {
        getItem: k => store.get(k) ?? null,
        setItem: (k, v) => store.set(k, v),
        removeItem: k => store.delete(k)
    };
    const field = { value: '', focus() {}, addEventListener() {}, replaceChildren() {}, classList: { add() {}, remove() {} } };
    const document = { getElementById: () => field, body: field, addEventListener() {} };
    const app = { ui: { showToast() {} }, render: { settings() {} } };
    runInNewContext(source, {
        app, localStorage, document, crypto, window: { crypto, addEventListener() {} },
        TextEncoder, setTimeout: () => 0, clearTimeout() {}
    });
    return {app, field, store, lock: app.security};
}

test('screen PIN is salted, verifiable and removable only with confirmation', async () => {
    const {app, field, store, lock} = createApp();
    const pin = 'example-long-pin';
    assert.equal(await lock.setPin(pin), true);
    const saved = store.get(key);
    assert.match(saved, /^pbkdf2-sha256-v1:[0-9a-f]{32}:[0-9a-f]{64}$/);
    assert(!saved.includes(pin));
    const other = createApp();
    await other.lock.setPin(pin);
    assert.notEqual(saved, other.store.get(key));

    lock.init();
    assert.equal(lock.isLocked, true);
    field.value = 'invalid';
    assert.equal(await lock.unlock(field.value), false);
    assert.equal(field.value, '');
    assert.equal(lock.isLocked, true);
    assert.equal(await lock.unlock(pin), true);
    app.ui.showCustomPrompt = async () => 'invalid';
    await lock.removePin();
    assert.equal(store.get(key), saved);
    app.ui.showCustomPrompt = async () => pin;
    await lock.removePin();
    assert.equal(store.has(key), false);
});

test('existing PIN records are upgraded on the first successful secure unlock', async () => {
    const {store, lock} = createApp();
    const pin = 'example-legacy';
    const old = String(Array.from(pin).reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) | 0, 0));
    store.set(key, old);
    lock.init();
    assert.equal(await lock.unlock('wrong'), false);
    assert.equal(store.get(key), old);
    assert.equal(await lock.unlock(pin), true);
    assert.match(store.get(key), /^pbkdf2-sha256-v1:/);
    lock.lock();
    assert.equal(await lock.unlock(pin), true);
});

test('missing Web Crypto never downgrades new PINs to legacy storage', async () => {
    const {store, lock} = createApp({});
    assert.equal(await lock.setPin('example'), false);
    assert.equal(store.size, 0);
});
