import { useMemo, useCallback } from 'react';
import { BitmapLayer, PathLayer, PickingInfo, PolygonLayer, ScatterplotLayer, TileLayer, GeoJsonLayer } from 'deck.gl';
import { ARCGIS_BASEMAP_URL, ARCGIS_LABELS_URL } from '@/constants/arcgis/arcgisMaps';
import { SAMPLE_POINTS, SAMPLE_POLYGONS, SAMPLE_POLYLINES } from '@/constants/samples/samplePoints';
import { hexToRgb } from '@/lib/utils';

export const useLayers = (geoJsonDataHook: ReturnType<typeof import('./useGeoJsonData').useGeoJsonData>) => {
  const { geoJsonData, hasData } = geoJsonDataHook;
  
  const onClick = useCallback((info: PickingInfo): void => {
    if (info.object) {
      alert(`Clicked on object at coordinates: ${info.coordinate}`);
    }
  }, []);

  const layers = useMemo(() => {
    const baseLayers: any[] = [
      // ArcGIS satellite imagery basemap
      new TileLayer({
        id: 'arcgis-basemap',
        data: ARCGIS_BASEMAP_URL,
        minZoom: 0,
        maxZoom: 19,
        tileSize: 256,
        renderSubLayers: (props: any) => {
          const {
            bbox: { west, south, east, north },
          } = props.tile;

          return new BitmapLayer(props, {
            data: undefined,
            image: props.data,
            bounds: [west, south, east, north],
          });
        },
      }),

      // ArcGIS labels and boundaries overlay
      new TileLayer({
        id: 'arcgis-labels',
        data: ARCGIS_LABELS_URL,
        minZoom: 0,
        maxZoom: 19,
        tileSize: 256,
        renderSubLayers: (props: any) => {
          const {
            bbox: { west, south, east, north },
          } = props.tile;

          return new BitmapLayer(props, {
            data: undefined,
            image: props.data,
            bounds: [west, south, east, north],
          });
        },
      }),

      // Points layer
      new ScatterplotLayer({
        id: 'points',
        data: SAMPLE_POINTS,
        getPosition: (d: any) => d.geometry.coordinates,
        getRadius: (d: any) => d.properties.radius || 10,
        getFillColor: (d: any) => d.properties.color || [255, 0, 0, 255],
        pickable: true,
        autoHighlight: true,
        onClick: onClick,
      }),

      // Polylines layer
      new PathLayer({
        id: 'polylines',
        data: SAMPLE_POLYLINES,
        getPath: (d: any) => d.geometry.coordinates,
        getColor: (d: any) => d.properties.color || [255, 0, 0, 255],
        getWidth: (d: any) => d.properties.width || 5,
        pickable: true,
        autoHighlight: true,
        onClick: onClick,
      }),

      // Polygons layer
      new PolygonLayer({
        id: 'polygons',
        data: SAMPLE_POLYGONS,
        getPolygon: (d: any) => d.geometry.coordinates[0],
        getFillColor: (d: any) => d.properties.fillColor || [255, 0, 0, 200],
        getLineColor: (d: any) => d.properties.lineColor || [255, 0, 0, 255],
        getLineWidth: 2,
        pickable: true,
        autoHighlight: true,
        onClick: onClick,
      }),
    ];

    // Add GeoJSON layer if data is available
    if (hasData && geoJsonData) {
      baseLayers.push(
        new GeoJsonLayer({
          id: 'geojson-layer',
          data: geoJsonData,
          pickable: true,
          stroked: true,
          filled: true,
          extruded: false,
          pointType: 'circle',
          lineWidthScale: 20,
          lineWidthMinPixels: 2,
          // Optimized for performance with large datasets
          getFillColor: (d: any) => hexToRgb(d.properties.color || '#FF6B6B', 200),
          getLineColor: (d: any) => hexToRgb(d.properties.color || '#FF6B6B', 255),
          getRadius: (d: any) => d.properties.size ? d.properties.size * 10 : 100,
          getLineWidth: () => 2,
          autoHighlight: false, // Disable for better performance with large datasets
          onClick: onClick,
          // Performance optimizations
          highlightColor: [255, 255, 255, 128],
          parameters: {
            depthTest: false, // Better performance for 2D data
          },
          // Update triggers optimized
          updateTriggers: {
            getFillColor: [geoJsonData?.features?.length],
            getLineColor: [geoJsonData?.features?.length],
            getRadius: [geoJsonData?.features?.length],
          }
        })
      );
    }

    return baseLayers;
  }, [onClick, hasData, geoJsonData]);

  return { layers } as const;
};
