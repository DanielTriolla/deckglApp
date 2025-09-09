import { useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

interface DataChunk {
  features: any[];
  chunkNumber: number;
  totalChunks: number;
  progress: number;
}

interface StreamStatus {
  isStreaming: boolean;
  progress: number;
  totalFeatures: number;
  loadedFeatures: number;
  error?: string;
}

export const useWebSocket = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [geoJsonData, setGeoJsonData] = useState<any>(null);
  const [streamStatus, setStreamStatus] = useState<StreamStatus>({
    isStreaming: false,
    progress: 0,
    totalFeatures: 0,
    loadedFeatures: 0
  });

  // Initialize socket connection
  useEffect(() => {
    console.log('Initializing WebSocket connection...');
    const socketInstance = io('http://localhost:8080', {
      transports: ['websocket', 'polling'], // Allow fallback to polling
      timeout: 20000,
    });
    
    socketInstance.on('connect', () => {
      console.log('✅ Connected to WebSocket server, ID:', socketInstance.id);
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      console.log('❌ Disconnected from WebSocket server');
      setIsConnected(false);
    });

    socketInstance.on('connect_error', (error) => {
      console.error('❌ WebSocket connection error:', error);
      setIsConnected(false);
    });

    // Data streaming events
    socketInstance.on('dataStreamStart', (data) => {
      console.log('Data stream started:', data);
      setStreamStatus({
        isStreaming: true,
        progress: 0,
        totalFeatures: data.totalFeatures,
        loadedFeatures: 0
      });
      setGeoJsonData({ type: 'FeatureCollection', features: [] });
    });

    socketInstance.on('dataChunk', (chunk: DataChunk) => {
      console.log(`Received chunk ${chunk.chunkNumber}/${chunk.totalChunks} (${chunk.progress}%)`);
      
      setGeoJsonData((prevData: any) => ({
        type: 'FeatureCollection',
        features: prevData ? [...prevData.features, ...chunk.features] : chunk.features
      }));

      setStreamStatus(prev => ({
        ...prev,
        progress: chunk.progress,
        loadedFeatures: prev.loadedFeatures + chunk.features.length
      }));
    });

    socketInstance.on('dataStreamComplete', (data) => {
      console.log('Data stream completed:', data);
      setStreamStatus(prev => ({
        ...prev,
        isStreaming: false,
        progress: 100
      }));
    });

    socketInstance.on('dataStreamError', (error) => {
      console.error('Data stream error:', error);
      setStreamStatus(prev => ({
        ...prev,
        isStreaming: false,
        error: error.error
      }));
    });

    // Mixed data events
    socketInstance.on('mixedDataResponse', (data) => {
      console.log('Received mixed data:', data.features?.length, 'features');
      setGeoJsonData(data);
    });

    socketInstance.on('mixedDataError', (error) => {
      console.error('Mixed data error:', error);
      setStreamStatus(prev => ({
        ...prev,
        error: error.error
      }));
    });

    // Live feature updates
    socketInstance.on('newFeature', (feature) => {
      console.log('📍 New live feature received:', feature.geometry.type, feature);
      
      setGeoJsonData((prevData: any) => {
        if (!prevData || !prevData.features) {
          return {
            type: 'FeatureCollection',
            features: [feature]
          };
        }
        
        return {
          type: 'FeatureCollection',
          features: [...prevData.features, feature]
        };
      });

      // Update the loaded features count
      setStreamStatus(prev => ({
        ...prev,
        loadedFeatures: prev.loadedFeatures + 1,
        totalFeatures: prev.totalFeatures + 1
      }));
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  // Request all data
  const requestAllData = useCallback(() => {
    if (socket && isConnected) {
      console.log('🚀 Requesting all GeoJSON data...');
      socket.emit('requestAllGeoJsonData');
    } else {
      console.warn('⚠️ Cannot request all data - socket not connected', { socket: !!socket, isConnected });
    }
  }, [socket, isConnected]);

  // Request mixed data (preview)
  const requestMixedData = useCallback((limit?: number) => {
    if (socket && isConnected) {
      console.log('🚀 Requesting mixed GeoJSON data with limit:', limit);
      socket.emit('requestMixedGeoJsonData', { limit });
    } else {
      console.warn('⚠️ Cannot request mixed data - socket not connected', { socket: !!socket, isConnected });
    }
  }, [socket, isConnected]);

  return {
    socket,
    isConnected,
    geoJsonData,
    streamStatus,
    requestAllData,
    requestMixedData,
    hasData: !!geoJsonData?.features?.length
  };
};
