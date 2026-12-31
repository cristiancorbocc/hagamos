import React from 'react';
import { Composition } from 'remotion';
import { DocRecoleta, RecoletaMiniatura, DOC6_FIN } from './Doc6';
export const Root: React.FC = () => <>
  <Composition id="doc-recoleta" component={DocRecoleta} durationInFrames={Math.round(DOC6_FIN * 30)} fps={30} width={1920} height={1080} />
  <Composition id="recoleta-miniatura" component={RecoletaMiniatura} durationInFrames={1} fps={30} width={1280} height={720} />
</>;
