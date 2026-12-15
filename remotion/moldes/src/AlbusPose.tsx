import React from 'react';
import { AbsoluteFill } from 'remotion';
import { albus2 } from './albusCanchero';
export const AlbusPose: React.FC<{ p: Record<string, unknown> }> = ({ p }) => (
  <AbsoluteFill>
    <svg viewBox="-14 -10 428 428" width={400} height={400} dangerouslySetInnerHTML={{ __html: albus2({ viento: 0.7, ...p }) }} />
  </AbsoluteFill>
);
