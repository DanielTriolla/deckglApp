import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:8080',
});

// GeoJSON API endpoints
export const geoJsonApi = {
  getGeoJsonData: () => api.get('/api/geojson'),
  getApiInfo: () => api.get('/api'),
  getHealthCheck: () => api.get('/api/health'),
};