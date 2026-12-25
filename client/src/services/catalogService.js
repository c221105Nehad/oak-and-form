import api, { cleanParams } from './api';

export const productService = {
  list: (params) => api.get('/products', { params: cleanParams(params) }).then((r) => r.data),
  filters: () => api.get('/products/filters').then((r) => r.data.data),
  bySlug: (slug) => api.get(`/products/${slug}`).then((r) => r.data.data.product),
  related: (slug) => api.get(`/products/${slug}/related`).then((r) => r.data.data.products),
  recentlyViewed: (ids) =>
    api.get('/products/recently-viewed', { params: { ids: ids.join(',') } }).then((r) => r.data.data.products),
};

let categoriesCache = null;
export const categoryService = {
  list: () => {
    if (!categoriesCache) {
      categoriesCache = api.get('/categories').then((r) => r.data.data.categories).catch((err) => {
        categoriesCache = null;
        throw err;
      });
    }
    return categoriesCache;
  },
};

export const reviewService = {
  list: (productId, params) => api.get(`/reviews/product/${productId}`, { params }).then((r) => r.data),
  create: (body) => api.post('/reviews', body).then((r) => r.data),
};