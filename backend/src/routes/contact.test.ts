import assert from 'node:assert/strict';
import test from 'node:test';
import { contactMessageSchema } from './contact.js';

test('contact message requires a valid email and a bounded message', () => {
  assert.equal(contactMessageSchema.safeParse({
    name: 'Sana',
    email: 'sana@example.test',
    subject: 'Question',
    message: 'Comment récupérer ma commande ?',
  }).success, true);
  assert.equal(contactMessageSchema.safeParse({
    name: 'Sana',
    email: 'invalid',
    subject: 'Question',
    message: 'Trop court',
  }).success, false);
});
