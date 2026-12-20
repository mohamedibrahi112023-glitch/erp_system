import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, comparePasswords } from './helpers.js';

test('password hashes accept only the original password', async () => {
  const password = 'test-only-password';
  const hash = await hashPassword(password);
  assert.notEqual(hash, password);
  assert.equal(await comparePasswords(password, hash), true);
  assert.equal(await comparePasswords('different', hash), false);
});
