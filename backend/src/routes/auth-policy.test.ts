import assert from 'node:assert/strict';
import test from 'node:test';
import {
  passwordChangeSchema,
  profileUpdateSchema,
  registerSchema,
} from './auth-policy.js';

test('registration requires valid identity data and a bounded password', () => {
  assert.equal(registerSchema.safeParse({
    email: 'customer@example.test',
    password: 'a-secure-password',
    firstName: 'Test',
    lastName: 'Customer',
  }).success, true);
  assert.equal(registerSchema.safeParse({
    email: 'not-an-email',
    password: 'short',
    firstName: 'Test',
    lastName: 'Customer',
  }).success, false);
  assert.equal(registerSchema.safeParse({
    email: 'admin@example.test',
    password: 'a-secure-password',
    firstName: 'Site',
    lastName: 'Admin',
    role: 'ADMIN',
  }).success, false);
  assert.equal(registerSchema.safeParse({
    email: 'unicode@example.test',
    password: 'é'.repeat(37),
    firstName: 'Test',
    lastName: 'Customer',
  }).success, false);
});

test('profile updates accept only valid email and names', () => {
  assert.equal(profileUpdateSchema.safeParse({
    email: 'updated@example.test',
    firstName: 'Updated',
    lastName: 'Customer',
  }).success, true);
  assert.equal(profileUpdateSchema.safeParse({
    email: 'invalid',
    firstName: '',
    lastName: 'Customer',
  }).success, false);
});

test('password changes require the current password and a valid new password', () => {
  assert.equal(passwordChangeSchema.safeParse({
    currentPassword: 'old-password',
    newPassword: 'new-secure-password',
  }).success, true);
  assert.equal(passwordChangeSchema.safeParse({
    currentPassword: 'old-password',
    newPassword: 'short',
  }).success, false);
});
