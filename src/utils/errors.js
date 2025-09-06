class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
  }
}

class AuthError extends AppError {
  constructor(message = 'No autorizado') {
    super(message, 401);
  }
}

export { AppError, AuthError };


