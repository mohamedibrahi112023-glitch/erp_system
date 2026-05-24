export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);

  if (err.name === 'PrismaClientValidationError') {
    return res.status(400).json({ error: 'Invalid request data' });
  }

  if (err.name === 'PrismaClientKnownRequestError') {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Unique constraint violation' });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Resource not found' });
    }
  }

  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
};
