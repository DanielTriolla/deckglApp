import { DeckGL } from 'deck.gl';
import { memo, useRef, useEffect } from 'react';
import { INITIAL_VIEW_STATE } from '@/constants';
import { GetData } from '@/components/GetData';

interface StableDeckGLProps {
  layers: any[];
}

export const StableDeckGL = memo<StableDeckGLProps>(({ layers }) => {
  const deckRef = useRef<any>(null);
  const isInitialized = useRef(false);

  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;
  }, [isInitialized.current]);

  return (
    <DeckGL
      ref={deckRef}
      initialViewState={INITIAL_VIEW_STATE}
      controller={true}
      layers={layers}
      style={{ backgroundColor: '#fff' }}
    >
      <GetData />
    </DeckGL>
  );
});

StableDeckGL.displayName = 'StableDeckGL';
