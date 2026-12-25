import { body } from 'express-validator';

export const categoryRules = (isUpdate = false) => {
  const f = (name) => (isUpdate ? body(name).optional() : body(name));
  return [
    f('name').isString().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
    body('description').optional().isString().trim().isLength({ max: 500 }),
    body('sortOrder').optional().isInt().toInt(),
    body('isActive').optional().isBoolean().toBoolean(),
    body('image.url').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }),
    body('image.publicId').optional().isString(),
  ];
};