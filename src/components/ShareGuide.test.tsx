// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ShareGuide, guideShareUrl } from './ShareGuide';

describe('compartir una guía por WhatsApp', () => {
  it('el link lleva UTM para medir y el mensaje trae título y link', () => {
    expect(guideShareUrl('/blog/x', 'whatsapp')).toBe('https://www.chehagamos.com/blog/x?utm_source=whatsapp&utm_medium=share&utm_campaign=guia');
    render(<ShareGuide path="/blog/x" title="Piletas" />);
    const a = screen.getByRole('link', { name: /Mandar por WhatsApp/ });
    const text = decodeURIComponent(a.getAttribute('href')!.split('text=')[1]!);
    expect(text).toBe('Che, mirá esto: Piletas\nhttps://www.chehagamos.com/blog/x?utm_source=whatsapp&utm_medium=share&utm_campaign=guia');
  });
  it('en inglés en las guías en inglés', () => {
    render(<ShareGuide path="/blog/y" title="December" en />);
    expect(screen.getByRole('link', { name: /Share on WhatsApp/ })).toBeTruthy();
  });
});
