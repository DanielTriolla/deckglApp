import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:8080',
});

// GeoJSON API endpoints
export const geoJsonApi = {
  getGeoJsonData: (limit?: number, skip?: number) => {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());
    if (skip) params.append('skip', skip.toString());
    return api.get(`/api/geojson?${params.toString()}`);
  },
  getMixedGeoJsonData: (limit?: number) => {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());
    return api.get(`/api/geojson/mixed?${params.toString()}`);
  },
  getApiInfo: () => api.get('/api'),
  getHealthCheck: () => api.get('/api/health'),
  getStats: () => api.get('/api/stats'),
};