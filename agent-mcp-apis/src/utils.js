import { randomUUID } from "node:crypto";

export function nowIso() {
  return new Date().toISOString();
}

export function createUserId() {
  return randomUUID();
}

export function successResponse(message, data) {
  return {
    success: true,
    message,
    data
  };
}

export function errorResponse(message, errorCode) {
  return {
    success: false,
    message,
    errorCode
  };
}
