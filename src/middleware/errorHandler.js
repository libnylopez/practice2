export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

export function notFound(req, res, next) {
  next(new AppError(`No encontrado: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(err, req, res, next) { 
  const status = err.statusCode || 500;
  const body = {
    status: status >= 500 ? 'error' : 'fail',
    message: err.message || 'Error interno'
  };
  if (process.env.NODE_ENV !== 'production') {
    body.stack = err.stack;
  }
  res.status(status).json(body);
}


