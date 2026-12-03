import assert from 'node:assert/strict';
import test from 'node:test';
import type { NextFunction, Response } from 'express';
import { authorize } from './auth.js';

test('authorize returns 403 when the user role is not allowed', () => {
  let statusCode: number | undefined;
  const response = {
    status(code: number) {
      statusCode = code;
      return response;
    },
    json(_body: unknown) {
      return response;
    },
  } as unknown as Response;
  let nextCalled = false;

  authorize('ADMIN')(
    { user: { id: '1', role: 'CUSTOMER' } } as never,
    response,
    (() => {
      nextCalled = true;
    }) as NextFunction,
  );

  assert.equal(nextCalled, false);
  assert.equal(statusCode, 403);
});

test('authorize calls next for an allowed role', () => {
  const response = {} as Response;
  let nextCalled = false;

  authorize('SELLER', 'ADMIN')(
    { user: { id: '1', role: 'SELLER' } } as never,
    response,
    (() => {
      nextCalled = true;
    }) as NextFunction,
  );

  assert.equal(nextCalled, true);
});
