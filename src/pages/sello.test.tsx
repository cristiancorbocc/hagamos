// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { ALL_MISSIONS } from '../content/catalog';
import { AGENDA_EVENTS, displayTitle } from '../events/agenda';
import { memoryStore } from '../test/fixtures';
import { buscarLugares, codigoSello } from './SelloLugares';

describe('sello Recomendado en Che, hagamos', () => {
  it('el código lleva a la ficha, usa el SVG propio y escapa lo raro', () => {
    expect(codigoSello('teatro-colon')).toBe(
      '<a href="https://www.chehagamos.com/lugares/teatro-colon" target="_blank" rel="noopener"><img src="https://www.chehagamos.com/marca/sello-recomendado.svg" alt="Recomendado en Che, hagamos" width="240" height="96"></a>',
    );
    expect(codigoSello('x', true)).toContain('/marca/sello-recomendado-oscuro.svg');
    const raro = codigoSello('a"><script>');
    expect(raro).not.toContain('<script>');
    expect(raro).toContain('&quot;&gt;&lt;script&gt;');
  });

  it('el buscador ignora tildes y mayúsculas y devuelve 8 como máximo', () => {
    const lista = Array.from({ length: 20 }, (_, i) => ({ name: `Café ${i}` }));
    expect(buscarLugares(lista, 'cafe')).toHaveLength(8);
    expect(buscarLugares(lista, 'c')).toHaveLength(0);
  });

  it('/para-lugares#sello: busca, arma el código con el slug y lo copia', async () => {
    window.history.replaceState({}, '', '/para-lugares');
    const copiar = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: copiar }, configurable: true });
    const { container } = render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
    expect(await screen.findByRole('heading', { name: 'El sello para tu web' })).toBeInTheDocument();
    expect(container.querySelector('section#sello')).not.toBeNull();
    fireEvent.change(screen.getByLabelText('Buscá tu lugar'), { target: { value: 'Teatro Colón' } });
    const op = await screen.findByRole('button', { name: /^Teatro Colón/ });
    fireEvent.click(op);
    const code = container.querySelector('#sello pre code')?.textContent ?? '';
    expect(code).toContain('https://www.chehagamos.com/lugares/teatro-colon');
    fireEvent.click(screen.getByRole('button', { name: 'Copiar código' }));
    await waitFor(() => expect(screen.getByText('Copiado')).toBeInTheDocument());
    expect(copiar).toHaveBeenCalledWith(code);
    expect(container.querySelector('#sello')?.textContent).not.toMatch(/\bapp\b/i);
  });

  it('/agenda/publica-tu-evento: quien organiza arma el sello con el link a la ficha de su evento', async () => {
    window.history.replaceState({}, '', '/agenda/publica-tu-evento');
    const { container } = render(<App catalog={[...ALL_MISSIONS]} includesDrafts={false} localStore={memoryStore()} sessionStore={memoryStore()} />);
    const evento = AGENDA_EVENTS[0]!;
    fireEvent.change(await screen.findByLabelText('Buscá tu evento'), { target: { value: displayTitle(evento.title) } });
    fireEvent.click(container.querySelector('#sello ul button')!);
    expect(container.querySelector('#sello pre code')?.textContent).toMatch(/https:\/\/www\.chehagamos\.com\/agenda\/[a-z0-9-]+"/);
  });
});
