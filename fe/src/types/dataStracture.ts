// GeoJSON Feature types
interface GeoJSONPointFeature {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
  properties: {
    color: [number, number, number];
    radius: number;
  };
}

interface GeoJSONLineStringFeature {
  type: 'Feature';
  geometry: {
    type: 'LineString';
    coordinates: [number, number][];
  };
  properties: {
    color: [number, number, number];
    width: number;
  };
}

interface GeoJSONPolygonFeature {
  type: 'Feature';
  geometry: {
    type: 'Polygon';
    coordinates: [[number, number][]];
  };
  properties: {
    fillColor: [number, number, number, number];
    lineColor: [number, number, number, number];
  };
}

// Legacy types (keeping for backward compatibility if needed)
interface PointType {
  position: [number, number];
  color: [number, number, number];
  radius: number;
}

interface PolylineType {
  path: [number, number][];
  color: [number, number, number];
  width: number;
}

interface PolygonType {
  polygon: [number, number][];
  fillColor: [number, number, number, number];
  lineColor: [number, number, number, number];
}

export type {
  GeoJSONPointFeature,
  GeoJSONLineStringFeature,
  GeoJSONPolygonFeature,
  PointType,
  PolylineType,
  PolygonType,
};
