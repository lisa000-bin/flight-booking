module.exports = (schema) => (req, res, next) => {
  const result = schema.safeParse({ body: req.body, query: req.query, params: req.params });
  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: { message: 'Ошибка валидации', details: result.error.flatten() }
    });
  }
  next();
};