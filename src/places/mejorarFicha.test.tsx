// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MejorarFicha } from '../components/MejorarFicha';
import { RouterProvider } from '../router';
import { PLACES } from './places';
import { esGastronomia } from './gastronomia';
import { cuerpoMejorarFicha, mejorarFichaMailto } from './mejorarFicha';

const lugar = PLACES.find(esGastronomia)!;

describe('¿Es tu lugar? Mejorá tu ficha (dueño, 15/12/2026)', () => {
  it('el mail armado trae el link de la ficha, nombre, apellido, email, fotos, permiso y el aviso de 48 h', () => {
    const cuerpo = cuerpoMejorarFicha(lugar);
    expect(cuerpo).toContain(`https://www.chehagamos.com/lugares/${lugar.id}`);
    for (const campo of ['Nombre: ', 'Apellido: ', 'Email: ', 'entre 3 y 5 fotos', 'Autorizo', 'redes sociales', '48 horas', '@marcadellocal']) {
      expect(cuerpo).toContain(campo);
    }
    // Nunca pedimos precios ni horarios (dueño, 15/12/2026).
    expect(cuerpo).not.toMatch(/precio|horario/i);
  });

  it('el mailto va a chehagamos@gmail.com y un nombre con & o # no rompe el link', () => {
    const href = mejorarFichaMailto({ id: 'x', name: 'Bar & Café #1' });
    expect(href.startsWith('mailto:chehagamos@gmail.com?subject=')).toBe(true);
    expect(href).not.toMatch(/[&#] /);
    const asunto = new URL(href).searchParams.get('subject');
    expect(asunto).toBe('Mejorar ficha: Bar & Café #1');
  });

  it('al tocar el botón avisa cómo y cuándo se valida', () => {
    render(
      <RouterProvider initialPath="/">
        <MejorarFicha lugar={lugar} />
      </RouterProvider>,
    );
    const boton = screen.getByRole('link', { name: 'Mejorá tu ficha gratis' });
    expect(boton).toHaveAttribute('data-ev', 'mejorar_ficha');
    fireEvent.click(boton);
    expect(screen.getByRole('status')).toHaveTextContent('Se abrió tu mail');
    expect(screen.getByRole('status')).toHaveTextContent('48 horas');
  });
});
