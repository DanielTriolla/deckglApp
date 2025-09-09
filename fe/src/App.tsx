import { StableDeckGL } from '@/components/StableDeckGL';
import { useLayers } from './hooks/useLayers';

export default function App() {
  const { layers } = useLayers();

  return (
    <div className="relative w-full h-screen">
      <StableDeckGL layers={layers} />
    </div>
  );
}
