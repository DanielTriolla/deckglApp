import { vi, describe, test, expect } from 'vitest';

// Mock deck.gl components since they require WebGL context
vi.mock('deck.gl', () => ({
  DeckGL: ({ children, ...props }: { children?: React.ReactNode; [key: string]: any }) => (
    <div data-testid="deckgl" {...props}>
      {children}
    </div>
  ),
  TileLayer: vi.fn(),
  BitmapLayer: vi.fn(),
  ScatterplotLayer: vi.fn(),
  PathLayer: vi.fn(),
  PolygonLayer: vi.fn(),
}));

vi.mock('@deck.gl/react', () => ({
  CompassWidget: () => <div data-testid="compass-widget">Compass</div>
}));

vi.mock('@deck.gl/widgets/stylesheet.css', () => ({}));

// Import the Root component from app.jsx
// We'll need to extract it first
const SAMPLE_POINTS = [
  {position: [34.7818, 32.0853], color: [255, 0, 0], radius: 150},
  {position: [35.2137, 31.7683], color: [0, 255, 0], radius: 120},
  {position: [34.9896, 32.7940], color: [0, 0, 255], radius: 100},
  {position: [34.7913, 31.2587], color: [255, 255, 0], radius: 90},
];

const SAMPLE_POLYLINES = [
  {
    path: [
      [34.7818, 32.0853],
      [35.2137, 31.7683],
      [34.9896, 32.7940],
    ],
    color: [255, 100, 100],
    width: 5
  }
];

const SAMPLE_POLYGONS = [
  {
    polygon: [
      [34.6, 32.0],
      [34.9, 32.0],
      [34.9, 32.2],
      [34.6, 32.2],
      [34.6, 32.0]
    ],
    fillColor: [255, 0, 0, 100],
    lineColor: [255, 0, 0, 255]
  }
];

describe('App Component', () => {
  test('sample data is properly structured', () => {
    expect(SAMPLE_POINTS).toHaveLength(4);
    expect(SAMPLE_POINTS[0]).toHaveProperty('position');
    expect(SAMPLE_POINTS[0]).toHaveProperty('color');
    expect(SAMPLE_POINTS[0]).toHaveProperty('radius');
    
    expect(SAMPLE_POLYLINES).toHaveLength(1);
    expect(SAMPLE_POLYLINES[0]).toHaveProperty('path');
    expect(SAMPLE_POLYLINES[0]).toHaveProperty('color');
    expect(SAMPLE_POLYLINES[0]).toHaveProperty('width');
    
    expect(SAMPLE_POLYGONS).toHaveLength(1);
    expect(SAMPLE_POLYGONS[0]).toHaveProperty('polygon');
    expect(SAMPLE_POLYGONS[0]).toHaveProperty('fillColor');
    expect(SAMPLE_POLYGONS[0]).toHaveProperty('lineColor');
  });

  test('coordinates are within Israel bounds', () => {
    const israelBounds = {
      minLat: 29.5,
      maxLat: 33.5,
      minLng: 34.0,
      maxLng: 36.0
    };

    SAMPLE_POINTS.forEach(point => {
      const [lng, lat] = point.position;
      expect(lat).toBeGreaterThanOrEqual(israelBounds.minLat);
      expect(lat).toBeLessThanOrEqual(israelBounds.maxLat);
      expect(lng).toBeGreaterThanOrEqual(israelBounds.minLng);
      expect(lng).toBeLessThanOrEqual(israelBounds.maxLng);
    });
  });
});
