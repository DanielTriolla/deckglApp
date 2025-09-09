import { StableDeckGL } from '@/components/StableDeckGL';
import { DataControls } from '@/components/DataControls';
import { useLayers } from './hooks/useLayers';
import { useGeoJsonData } from './hooks/useGeoJsonData';

export default function App() {
  // Centralized data management
  const geoJsonDataHook = useGeoJsonData();
  const { layers } = useLayers(geoJsonDataHook);

  return (
    <div className="relative w-full h-screen">
      <StableDeckGL layers={layers} />
      <DataControls geoJsonDataHook={geoJsonDataHook as any} />
    </div>
  );
}
