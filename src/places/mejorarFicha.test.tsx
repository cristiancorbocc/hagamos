// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MejorarFicha } from '../components/MejorarFicha';
import { RouterProvider } from '../router';
import { PLACES } from './places';
import { esGastronomia } from './gastronomia';
import { cuerpoMejorarFicha, mejorarFichaGmail, mejorarFichaMailto, mejorarFichaOutlook } from './mejorarFicha';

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

  it('Gmail y Outlook en la web llevan destinatario, asunto y cuerpo (sin programa de mail también funciona)', () => {
    const g = new URL(mejorarFichaGmail(lugar));
    expect(g.hostname).toBe('mail.google.com');
    expect(g.searchParams.get('to')).toBe('chehagamos@gmail.com');
    expect(g.searchParams.get('su')).toBe(`Mejorar ficha: ${lugar.name}`);
    expect(g.searchParams.get('body')).toContain(`/lugares/${lugar.id}`);
    const o = new URL(mejorarFichaOutlook(lugar));
    expect(o.hostname).toBe('outlook.live.com');
    expect(o.searchParams.get('to')).toBe('chehagamos@gmail.com');
    expect(o.searchParams.get('body')).toContain('Apellido: ');
  });

  it('ofrece Gmail, Outlook, programa de mail y copiar; al tocar avisa cómo y cuándo se valida', () => {
    render(
      <RouterProvider initialPath="/">
        <MejorarFicha lugar={lugar} />
      </RouterProvider>,
    );
    for (const nombre of [/Escribir desde Gmail/, /Desde Outlook/, /Con mi programa de mail/]) {
      expect(screen.getByRole('link', { name: nombre })).toHaveAttribute('data-ev', 'mejorar_ficha');
    }
    expect(screen.getByRole('button', { name: 'Copiar el mail armado' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('48 horas');
    fireEvent.click(screen.getByRole('link', { name: /Escribir desde Gmail/ }));
    expect(screen.getByRole('status')).toHaveTextContent('Se abrió tu mail');
  });
});
