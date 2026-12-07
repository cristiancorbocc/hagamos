import type { CardImage } from '../photos/referencia';
import { useCardImage } from './PhotoScope';

/** Miniatura de una lista (portada, mes, recorridos, test): la foto exacta o una de referencia sin repetir en la pantalla. */
export function PlanThumb({ id, clave, own }: { id: string; clave: string; own: CardImage | null }) {
  const img = useCardImage(id, clave, own);
  if (!img) return null;
  return <img className="city-thumb" src={img.src} alt="" width={160} height={100} loading="lazy" decoding="async" />;
}
