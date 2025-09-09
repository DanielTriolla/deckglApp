import { GeoJSONPointFeature, GeoJSONPolygonFeature, GeoJSONLineStringFeature } from '../../types';

const SAMPLE_POINTS: GeoJSONPointFeature[] = [
  {
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [34.7818, 32.0853], // Tel Aviv
    },
    properties: {
      color: [255, 0, 0],
      radius: 150,
    },
  },
  {
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [35.2137, 31.7683], // Jerusalem
    },
    properties: {
      color: [0, 255, 0],
      radius: 120,
    },
  },
  {
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [34.9896, 32.794], // Haifa
    },
    properties: {
      color: [0, 0, 255],
      radius: 100,
    },
  },
  {
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [34.7913, 31.2587], // Be'er Sheva
    },
    properties: {
      color: [255, 255, 0],
      radius: 90,
    },
  },
];

const SAMPLE_POLYLINES: GeoJSONLineStringFeature[] = [
  {
    type: 'Feature',
    geometry: {
      type: 'LineString',
      coordinates: [
        [34.7818, 32.0853], // Tel Aviv
        [35.2137, 31.7683], // Jerusalem
        [34.9896, 32.794], // Haifa
      ],
    },
    properties: {
      color: [255, 100, 100],
      width: 5,
    },
  },
  {
    type: 'Feature',
    geometry: {
      type: 'LineString',
      coordinates: [
        [35.2137, 31.7683], // Jerusalem
        [34.7913, 31.2587], // Be'er Sheva
        [35.0818, 32.3215], // Netanya
      ],
    },
    properties: {
      color: [100, 255, 100],
      width: 3,
    },
  },
];

const SAMPLE_POLYGONS: GeoJSONPolygonFeature[] = [
  {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [34.6, 32.0], // Area around Tel Aviv
          [34.9, 32.0],
          [34.9, 32.2],
          [34.6, 32.2],
          [34.6, 32.0],
        ],
      ],
    },
    properties: {
      fillColor: [255, 0, 0, 100],
      lineColor: [255, 0, 0, 255],
    },
  },
  {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [35.1, 31.6], // Area around Jerusalem
          [35.3, 31.6],
          [35.3, 31.9],
          [35.1, 31.9],
          [35.1, 31.6],
        ],
      ],
    },
    properties: {
      fillColor: [0, 255, 0, 100],
      lineColor: [0, 255, 0, 255],
    },
  },
];

export { SAMPLE_POINTS, SAMPLE_POLYLINES, SAMPLE_POLYGONS };
