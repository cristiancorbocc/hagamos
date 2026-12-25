import React from 'react';
import { Composition } from 'remotion';
import { DocLaBoca, LaBocaMiniatura, DOC4_FIN } from './Doc4';
export const Root: React.FC = () => <>
  <Composition id="doc-la-boca" component={DocLaBoca} durationInFrames={Math.round(DOC4_FIN * 30)} fps={30} width={1920} height={1080} />
  <Composition id="la-boca-miniatura" component={LaBocaMiniatura} durationInFrames={1} fps={30} width={1280} height={720} />
</>;
