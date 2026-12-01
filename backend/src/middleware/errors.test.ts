import assert from "node:assert/strict";
import { it } from "node:test";
import type { Request, Response } from "express";
import { errorHandler, HttpError } from "./errors";

it("includes an application code on a coded HTTP error", () => {
  let payload: unknown;
  const response = {
    headersSent: false,
    status() { return this; },
    json(body: unknown) {
      payload = body;
      return this;
    },
  } as unknown as Response;

  errorHandler(
    new HttpError(403, "Vui lòng đổi mật khẩu.", "PASSWORD_CHANGE_REQUIRED"),
    {} as Request,
    response,
    () => assert.fail("unexpected next call"),
  );

  assert.deepEqual(payload, {
    message: "Vui lòng đổi mật khẩu.",
    code: "PASSWORD_CHANGE_REQUIRED",
  });
});

it("returns a generic 500 without logging internal error details", () => {
  const originalConsoleError = console.error;
  const logEntries: unknown[][] = [];
  console.error = (...args: unknown[]) => {
    logEntries.push(args);
  };

  try {
    let statusCode = 0;
    let payload: unknown;
    const response = {
      headersSent: false,
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(body: unknown) {
        payload = body;
        return this;
      },
    } as unknown as Response;

    errorHandler(
      new Error("postgres://user:secret@db.example.test/app"),
      {} as Request,
      response,
      () => assert.fail("unexpected next call"),
    );

    assert.equal(statusCode, 500);
    assert.deepEqual(payload, { message: "Đã xảy ra lỗi máy chủ" });
    assert.doesNotMatch(JSON.stringify(logEntries), /secret|db\.example|postgres:/u);
    assert.doesNotMatch(JSON.stringify(payload), /secret|db\.example|postgres:/u);
  } finally {
    console.error = originalConsoleError;
  }
});
