// Strips MongoDB operator keys ($ne, $gt, ...) and dotted keys from request bodies.
const clean = (value) => {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !key.startsWith('$') && !key.includes('.'))
        .map(([key, val]) => [key, clean(val)])
    );
  }
  return value;
};

const sanitize = (req, res, next) => {
  if (req.body) req.body = clean(req.body);
  next();
};

export default sanitize;