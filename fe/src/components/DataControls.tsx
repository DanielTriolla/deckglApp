interface DataControlsProps {
  geoJsonDataHook: any; // Simplified type for now
}

export const DataControls = ({ geoJsonDataHook }: DataControlsProps) => {
  const { 
    streamStatus, 
    dataMode, 
    loadAllData, 
    loadPreviewData, 
    isConnected,
    geoJsonData 
  } = geoJsonDataHook;

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num);
  };

  return (
    <div className="absolute top-4 right-4 bg-white p-4 rounded-lg shadow-lg z-10 min-w-64">
      <h3 className="text-lg font-semibold mb-3">Data Controls</h3>
      
      {/* Connection Status */}
      <div className="mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className="text-sm">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      {/* Current Data Info */}
      <div className="mb-4 p-2 bg-gray-50 rounded">
        <div className="text-sm text-gray-600">Current Data:</div>
        <div className="font-medium">
          {geoJsonData?.features ? formatNumber(geoJsonData.features.length) : '0'} features
        </div>
        <div className="text-xs text-gray-500">
          Mode: {dataMode === 'all' ? 'All Data' : 'Preview'}
        </div>
      </div>

      {/* Loading Progress */}
      {streamStatus.isStreaming && (
        <div className="mb-4">
          <div className="text-sm text-gray-600 mb-1">Loading...</div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${streamStatus.progress}%` }}
            ></div>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {streamStatus.progress}% ({formatNumber(streamStatus.loadedFeatures)}/{formatNumber(streamStatus.totalFeatures)})
          </div>
        </div>
      )}

      {/* Error Display */}
      {streamStatus.error && (
        <div className="mb-4 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          Error: {streamStatus.error}
        </div>
      )}

      {/* Control Buttons */}
      <div className="space-y-2">
        <button
          onClick={() => {
            console.log('🔄 Preview button clicked');
            loadPreviewData();
          }}
          disabled={!isConnected || (streamStatus.isStreaming && dataMode === 'preview')}
          className="w-full px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
        >
          {dataMode === 'preview' && streamStatus.isStreaming ? 'Loading Preview...' : 'Load Preview (1K features)'}
        </button>
        
        <button
          onClick={() => {
            console.log('🚀 Load All Data button clicked');
            console.log('Connection status:', isConnected);
            console.log('Current data mode:', dataMode);
            loadAllData();
          }}
          disabled={!isConnected || (streamStatus.isStreaming && dataMode === 'all')}
          className="w-full px-3 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
        >
          {dataMode === 'all' && streamStatus.isStreaming ? `Loading All... (${streamStatus.progress}%)` : 'Load All Data (100K features)'}
        </button>
        
        {/* Debug button */}
        <button
          onClick={() => {
            console.log('🐛 Debug info:');
            console.log('- isConnected:', isConnected);
            console.log('- dataMode:', dataMode);
            console.log('- streamStatus:', streamStatus);
            console.log('- geoJsonData features:', geoJsonData?.features?.length);
          }}
          className="w-full px-2 py-1 bg-gray-500 text-white rounded text-xs"
        >
          Debug Info
        </button>
      </div>

      {/* Performance Warning */}
      {dataMode === 'all' && !streamStatus.isStreaming && (
        <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-yellow-700 text-xs">
          ⚠️ Loading all data may impact performance on slower devices.
        </div>
      )}
    </div>
  );
};
