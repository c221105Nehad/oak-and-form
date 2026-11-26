import slugify from 'slugify';

export const str = (value) => (typeof value === 'string' ? value.trim() : '');

export const csv = (value) =>
  str(value).split(',').map((s) => s.trim()).filter(Boolean);

export const parseNumber = (value) => {
  if (typeof value !== 'string' || value.trim() === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
};

export const pick = (obj, keys) =>
  keys.reduce((acc, key) => {
    if (obj && obj[key] !== undefined) acc[key] = obj[key];
    return acc;
  }, {});

export const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export const generateUniqueSlug = async (Model, source, excludeId = null) => {
  const base = slugify(source, { lower: true, strict: true }) || 'item';
  let slug = base;
  let i = 2;
  while (await Model.exists({ slug, ...(excludeId && { _id: { $ne: excludeId } }) })) {
    slug = `${base}-${i++}`;
  }
  return slug;
};