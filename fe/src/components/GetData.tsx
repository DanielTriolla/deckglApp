import { Button } from './ui/button';
import { GET_DATA } from '@/constants/map/getData';
import { useGeoJsonData } from '@/hooks/useGeoJsonData';

export const GetData = () => {
  const { geoJsonData, isLoading, error, refetch } = useGeoJsonData();

  const handleRefreshData = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    refetch();
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <Button
        onClick={handleRefreshData}
        disabled={isLoading}
        className="p-2 mt-4 text-black bg-white rounded-md cursor-pointer hover:bg-gray-200 disabled:opacity-50"
      >
        {isLoading ? 'Loading...' : `Refresh ${GET_DATA}`}
      </Button>
      {error && (
        <p className="mt-2 text-red-500 text-sm">
          Error loading data: {error instanceof Error ? error.message : 'Unknown error'}
        </p>
      )}
      {geoJsonData && (
        <p className="mt-2 text-green-500 text-sm">
          Displaying {geoJsonData.features?.length || 0} GeoJSON features on map
        </p>
      )}
      {isLoading && (
        <p className="mt-2 text-blue-500 text-sm">
          Loading GeoJSON data...
        </p>
      )}
    </div>
  );
};
