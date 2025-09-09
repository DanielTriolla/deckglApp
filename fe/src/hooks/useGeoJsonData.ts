import { useQuery } from '@tanstack/react-query';
import { geoJsonApi } from '@/services/axios';
import { useEffect } from 'react';

export const useGeoJsonData = () => {
  const { data, isLoading, error, refetch } = useQuery({ 
    queryKey: ['geoJsonData'], 
    queryFn: () => geoJsonApi.getMixedGeoJsonData(500), // Get 500 features with mixed geometry types (70% points, 30% polygons)
    enabled: true // Fetch automatically when component mounts
  });

  // Extract the actual GeoJSON data from the axios response
  const geoJsonData = data?.data || null;
  
  // Debug logging
  useEffect(() => {
    if (geoJsonData) {
      console.log(`GeoJSON Data loaded: ${geoJsonData.features?.length} features`);
    }
  }, [geoJsonData]);

  useEffect(() => {
    if (error) {
      console.error('GeoJSON fetch error:', error);
    }
  }, [error]);
  
  return {
    geoJsonData,
    isLoading,
    error,
    refetch,
    hasData: !!geoJsonData
  };
};
