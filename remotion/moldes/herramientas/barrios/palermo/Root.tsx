import React from 'react';
import { Composition } from 'remotion';
import { DocPalermo, PalermoMiniatura, DOC5_FIN } from './Doc5';
export const Root: React.FC = () => <>
  <Composition id="doc-palermo" component={DocPalermo} durationInFrames={Math.round(DOC5_FIN * 30)} fps={30} width={1920} height={1080} />
  <Composition id="palermo-miniatura" component={PalermoMiniatura} durationInFrames={1} fps={30} width={1280} height={720} />
</>;
