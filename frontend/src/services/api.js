import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Admin key is entered by the operator, never embedded in the bundle.
API.interceptors.request.use(config => {
  const path = config.url || '';
  const protectedWrite = (path.startsWith('/admin/') || ['/reviews/upload', '/reviews/amazon-import'].includes(path)) && config.method !== 'get';
  if (protectedWrite && sessionStorage.getItem('reviewiq_admin_key')) {
    config.headers['X-Admin-Key'] = sessionStorage.getItem('reviewiq_admin_key');
  }
  return config;
});
export const fetchProducts = (params = {}) => API.get('/products', { params });
export const fetchProductById = (id) => API.get(`/products/${id}`);
export const fetchProductReviews = (id, params = {}) => API.get(`/products/${id}/reviews`, { params });
export const fetchProductSentiment = (id) => API.get(`/products/${id}/sentiment`);
export const fetchProductAspects = (id) => API.get(`/products/${id}/aspects`);
export const fetchProductRanking = (category) => API.get('/products/ranking', { params: { category } });
export const compareProducts = (product_ids) => API.post('/products/compare', { product_ids });

export const analyzeSingleReview = (review_text, rating, product_name) =>
  API.post('/reviews/analyze', { review_text, rating, product_name });

export const importAmazonReviews = (asin, numReviews = 25) =>
  API.post('/reviews/amazon-import', { asin, num_reviews: numReviews });

export const uploadReviewsCsv = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return API.post('/reviews/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const getRecommendations = (data) => API.post('/recommend', data);
export const naturalLanguageSearch = (query) => API.post('/search', { query });
export const chatWithAssistant = (message) => API.post('/chat', { message });
export const fetchDashboardAnalytics = () => API.get('/analytics');

export const trainModels = () => API.post('/admin/train');
export const fetchModelsInfo = () => API.get('/admin/models');
export const selectActiveModel = (model_name) => API.post('/admin/model-select', { model_name });
export const fetchAspectWeights = () => API.get('/admin/aspect-weights');
export const updateAspectWeights = (weights) => API.post('/admin/aspect-weights', weights);

export default API;
