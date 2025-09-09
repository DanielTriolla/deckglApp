import { useWebSocket } from './useWebSocket';
import { useEffect, useState } from 'react';

export const useGeoJsonData = () => {
  const { 
    geoJsonData, 
    streamStatus, 
    isConnected, 
    requestAllData, 
    requestMixedData, 
    hasData 
  } = useWebSocket();
  
  const [dataMode, setDataMode] = useState<'preview' | 'all'>('preview');

  // Auto-request preview data when connected
  useEffect(() => {
    if (isConnected && dataMode === 'preview') {
      requestMixedData(1000); // Start with 1000 mixed features
    }
  }, [isConnected, dataMode, requestMixedData]);

  // Function to load all data
  const loadAllData = () => {
    setDataMode('all');
    requestAllData();
  };

  // Function to load preview data
  const loadPreviewData = () => {
    setDataMode('preview');
    requestMixedData(1000);
  };
  
  // Debug logging
  useEffect(() => {
    if (geoJsonData) {
      console.log(`GeoJSON Data loaded: ${geoJsonData.features?.length} features`);
      if (streamStatus.isStreaming) {
        console.log(`Progress: ${streamStatus.progress}% (${streamStatus.loadedFeatures}/${streamStatus.totalFeatures})`);
      }
    }
  }, [geoJsonData, streamStatus]);

  useEffect(() => {
    if (streamStatus.error) {
      console.error('GeoJSON stream error:', streamStatus.error);
    }
  }, [streamStatus.error]);
  
  return {
    geoJsonData,
    isLoading: streamStatus.isStreaming,
    error: streamStatus.error,
    streamStatus,
    hasData,
    dataMode,
    loadAllData,
    loadPreviewData,
    isConnected
  };
};
