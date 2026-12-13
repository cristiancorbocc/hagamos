// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { QuickActions } from './QuickActions';

let notify: (visible: boolean) => void = () => {};
class FakeObserver {
  constructor(cb: IntersectionObserverCallback) {
    notify = (visible) => cb([{ isIntersecting: visible, intersectionRatio: visible ? 1 : 0.4 } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
  }
  observe() {}
  disconnect() {}
}

function Ficha() {
  const ref = useRef<HTMLParagraphElement>(null);
  return (
    <>
      <p ref={ref}>Botones principales</p>
      <QuickActions watch={ref} whatsappHref="https://wa.me/?text=x" mapsHref="https://www.google.com/maps/search/?api=1&query=x" title="Obra" type="event" id="x" />
    </>
  );
}

describe('barra fija de la ficha', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('arranca oculta y aparece solo cuando los botones principales no se ven', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    const { container } = render(<Ficha />);
    const bar = container.querySelector<HTMLElement>('.quick-actions')!;
    expect(bar).toHaveAttribute('aria-label', 'Acciones rápidas');
    expect(bar).not.toBeVisible();
    act(() => notify(false));
    expect(bar).toBeVisible();
    expect(screen.getByRole('link', { name: /^Mandar al grupo/ })).toHaveAttribute('href', 'https://wa.me/?text=x');
    expect(screen.getByRole('link', { name: /^Cómo llegar/ })).toHaveAttribute('target', '_blank');
    act(() => notify(true));
    expect(bar).not.toBeVisible();
  });
});
