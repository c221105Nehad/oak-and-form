import { param } from 'express-validator';

export const idParam = (name = 'id') => param(name).isMongoId().withMessage(`Invalid ${name}`);
export const PHONE_REGEX = /^\+?[\d\s-]{7,20}$/;