export function notFound(req, res) {
  res.status(404).json({ message: `Not found: ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: 'Validation error', details: err.message });
  }
  if (err.code === 11000) {
    return res.status(400).json({ message: 'Duplicate value', details: err.keyValue });
  }
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
}

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
