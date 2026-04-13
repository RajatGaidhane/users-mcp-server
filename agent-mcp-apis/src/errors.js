export class AppError extends Error {
  constructor(status, message, errorCode) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
  }
}

export class ValidationError extends AppError {
  constructor(message) {
    super(400, message, "VALIDATION_ERROR");
  }
}

export class NotFoundError extends AppError {
  constructor(message) {
    super(404, message, "USER_NOT_FOUND");
  }
}

export class ConflictError extends AppError {
  constructor(message) {
    super(409, message, "EMAIL_ALREADY_EXISTS");
  }
}
