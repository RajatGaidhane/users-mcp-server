import { ValidationError } from "./errors.js";

const allowedStatuses = new Set(["active", "inactive"]);
const allowedCreateFields = new Set(["name", "email", "phone", "role", "status"]);
const allowedUpdateFields = new Set(["name", "email", "phone", "role", "status"]);

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function normalizeOptionalString(value, fieldName) {
  if (value === undefined) {
    return undefined;
  }

  if (value === null || value === "") {
    return "";
  }

  if (typeof value !== "string") {
    throw new ValidationError(`${fieldName} must be a string`);
  }

  return value.trim();
}

function validateAllowedFields(input, allowedFields) {
  const unknownFields = Object.keys(input).filter((field) => !allowedFields.has(field));

  if (unknownFields.length > 0) {
    throw new ValidationError(`Unsupported field(s): ${unknownFields.join(", ")}`);
  }
}

function validateEmail(email) {
  if (!isNonEmptyString(email)) {
    throw new ValidationError("email is required");
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new ValidationError("email must be a valid email address");
  }

  return normalizedEmail;
}

function validateStatus(status) {
  if (status === undefined) {
    return undefined;
  }

  if (typeof status !== "string" || !allowedStatuses.has(status)) {
    throw new ValidationError('status must be either "active" or "inactive"');
  }

  return status;
}

export function validateCreateUserPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ValidationError("Request body must be a JSON object");
  }

  validateAllowedFields(payload, allowedCreateFields);

  if (!isNonEmptyString(payload.name)) {
    throw new ValidationError("name is required");
  }

  const name = payload.name.trim();
  const email = validateEmail(payload.email);
  const phone = normalizeOptionalString(payload.phone, "phone") ?? "";
  const role = normalizeOptionalString(payload.role, "role") || "user";
  const status = validateStatus(payload.status) || "active";

  return {
    name,
    email,
    phone,
    role,
    status
  };
}

export function validateUpdateUserPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ValidationError("Request body must be a JSON object");
  }

  if ("userId" in payload || "createdAt" in payload) {
    throw new ValidationError("userId and createdAt cannot be updated");
  }

  validateAllowedFields(payload, allowedUpdateFields);

  const updates = {};

  if ("name" in payload) {
    if (!isNonEmptyString(payload.name)) {
      throw new ValidationError("name must be a non-empty string");
    }

    updates.name = payload.name.trim();
  }

  if ("email" in payload) {
    updates.email = validateEmail(payload.email);
  }

  if ("phone" in payload) {
    updates.phone = normalizeOptionalString(payload.phone, "phone") ?? "";
  }

  if ("role" in payload) {
    const role = normalizeOptionalString(payload.role, "role");

    if (!isNonEmptyString(role)) {
      throw new ValidationError("role must be a non-empty string");
    }

    updates.role = role;
  }

  if ("status" in payload) {
    updates.status = validateStatus(payload.status);
  }

  if (Object.keys(updates).length === 0) {
    throw new ValidationError("At least one updatable field is required");
  }

  return updates;
}
