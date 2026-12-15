
function notFound(req, res, next) {
  res.status(404).json({ message: 'Route not found' });
}

// Handles anything passed with next(err) or thrown inside async routes.
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  // Mongoose schema validation failed -> 400
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((e) => e.message).filter(Boolean);
    return res.status(400).json({ message: messages.join(', ') || err.message || 'Validation failed' });
  }

  // Malformed ObjectId -> 400
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id' });
  }

  // Malformed JSON body -> 400
  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && 'body' in err)) {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }

  // Errors carrying an explicit 4xx status
  if (Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: err.message || 'Bad request' });
  }

  // Everything else -> 500, no stack trace sent to the client
  console.error(err);
  return res.status(500).json({ message: 'Server error' });
}

module.exports = { notFound, errorHandler };
