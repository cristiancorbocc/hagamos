// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FiltroGrupo, FiltrosPanel } from './FiltrosPanel';

describe('panel de filtros (patrón único, 07/12/2026)', () => {
  it('arranca cerrado, dice cuántos filtros hay, se abre, limpia y muestra los resultados', () => {
    const limpiar = vi.fn();
    render(
      <FiltrosPanel activos={2} resultados={12} unidad="lugares" onLimpiar={limpiar}>
        <FiltroGrupo titulo="Zona">
          <button type="button">Centro</button>
        </FiltroGrupo>
      </FiltrosPanel>,
    );
    expect(screen.queryByRole('button', { name: 'Centro' })).not.toBeInTheDocument();
    const boton = screen.getByRole('button', { name: 'Filtros · 2' });
    expect(boton).toHaveAttribute('aria-haspopup', 'dialog');
    fireEvent.click(boton);
    expect(screen.getByRole('group', { name: 'Zona' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Centro' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Limpiar (2)' }));
    expect(limpiar).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Ver 12 lugares' }));
    expect(screen.queryByRole('button', { name: 'Centro' })).not.toBeInTheDocument();
  });

  it('sin filtros puestos no ofrece limpiar', () => {
    render(
      <FiltrosPanel activos={0} resultados={3} unidad="actividades" onLimpiar={() => undefined}>
        <span>x</span>
      </FiltrosPanel>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Filtros' }));
    expect(screen.queryByRole('button', { name: /^Limpiar/ })).not.toBeInTheDocument();
  });
});
