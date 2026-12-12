import { describe, expect, it, vi } from 'vitest';
import { makeMission } from '../test/fixtures';
import { buildShareData, shareIdea, shareText, whatsappUrl } from './share';

const mission = makeMission({ id: 'carta-001', title: 'Un plan', hook: 'Algo lindo.' });
const data = buildShareData(mission, 'https://ejemplo.test/');

describe('buildShareData', () => {
  it('incluye solo la idea pública y su enlace', () => {
    expect(data).toEqual({
      title: 'Che, hagamos: Un plan',
      text: 'Un plan. Algo lindo.',
      url: 'https://ejemplo.test/idea/carta-001',
    });
    expect(data.url).not.toMatch(/[?#]/); // sin preferencias ni identificadores en query/hash
  });
});

describe('shareIdea', () => {
  it('usa Web Share API si existe', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    expect(await shareIdea(data, { share })).toBe('shared');
    expect(share).toHaveBeenCalledWith(data);
  });

  it('cancelar el diálogo nativo no copia nada', async () => {
    const share = vi.fn().mockRejectedValue(new DOMException('cancel', 'AbortError'));
    const writeText = vi.fn();
    expect(await shareIdea(data, { share, clipboard: { writeText } })).toBe('cancelled');
    expect(writeText).not.toHaveBeenCalled();
  });

  it('si share falla por otra razón, copia al portapapeles', async () => {
    const share = vi.fn().mockRejectedValue(new DOMException('no', 'NotAllowedError'));
    const writeText = vi.fn().mockResolvedValue(undefined);
    expect(await shareIdea(data, { share, clipboard: { writeText } })).toBe('copied');
    expect(writeText).toHaveBeenCalledWith(shareText(data));
  });

  it('si canShare dice que no, copia al portapapeles', async () => {
    const share = vi.fn();
    const writeText = vi.fn().mockResolvedValue(undefined);
    expect(await shareIdea(data, { share, canShare: () => false, clipboard: { writeText } })).toBe('copied');
    expect(share).not.toHaveBeenCalled();
  });

  it('sin Web Share API copia al portapapeles', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    expect(await shareIdea(data, { clipboard: { writeText } })).toBe('copied');
  });

  it('sin share ni portapapeles → manual', async () => {
    expect(await shareIdea(data, {})).toBe('manual');
    expect(await shareIdea(data, undefined)).toBe('manual');
  });

  it('portapapeles denegado → manual', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    expect(await shareIdea(data, { clipboard: { writeText } })).toBe('manual');
  });
});

describe('whatsappUrl', () => {
  it('arma un wa.me con el plan y el enlace, sin destinatario ni datos personales', () => {
    const url = whatsappUrl(data);
    expect(url.startsWith('https://wa.me/?text=')).toBe(true);
    const text = decodeURIComponent(url.split('text=')[1]!);
    expect(text).toBe('Che, ¿hagamos esto? Un plan. Algo lindo.\nhttps://ejemplo.test/idea/carta-001');
    expect(data.url).not.toMatch(/utm_/); // el link canónico de la idea no cambia
  });
});
