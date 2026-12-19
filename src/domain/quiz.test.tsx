// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { matchRoute, RouterProvider } from '../router';
import { QuizPage } from '../pages/QuizPage';
import { PLACES } from '../places/places';
import { POSTS } from '../blog/posts';
import { RECORRIDOS } from '../places/recorridos';
import { QUESTIONS, RESULTS, quizResult, type Answers } from './quiz';

const combos = (): Answers[] => {
  let out: Answers[] = [{}];
  for (const q of QUESTIONS) out = out.flatMap((a) => q.options.map((o) => ({ ...a, [q.id]: o.id })));
  return out;
};

describe('test ¿Qué plan va con vos?', () => {
  it('toda combinación da un resultado, y todos los resultados se pueden obtener', () => {
    const got = new Set(combos().map((a) => quizResult(a).id));
    expect([...got].sort()).toEqual(RESULTS.map((r) => r.id).sort());
  });

  it('cada resultado lleva a lugares reales y a una página que existe', () => {
    const pages = new Set([...POSTS.filter((p) => p.status === 'published').map((p) => `/blog/${p.slug}`), ...RECORRIDOS.map((r) => `/recorridos/${r.slug}`), '/familia', '/lugares']);
    for (const r of RESULTS) {
      for (const id of r.places) expect(PLACES.some((p) => p.id === id), `${r.id}: ${id}`).toBe(true);
      expect(pages.has(r.next.to), `${r.id}: ${r.next.to}`).toBe(true);
      expect(r.text, r.id).not.toMatch(/\bapp\b/i);
    }
  });

  it('se responde con cuatro toques y muestra el resultado para compartir', () => {
    expect(matchRoute('/que-plan-va-con-vos')).toEqual({ name: 'quiz' });
    render(
      <RouterProvider>
        <QuizPage />
      </RouterProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'En pareja' }));
    fireEvent.click(screen.getByRole('button', { name: 'Aire libre y verde' }));
    fireEvent.click(screen.getByRole('button', { name: 'Algo' }));
    fireEvent.click(screen.getByRole('button', { name: 'De día' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Paseante de parques');
    expect(screen.getByRole('link', { name: /Compartir mi resultado/ })).toHaveAttribute('href', expect.stringContaining('r%3Dparques'));
  });
});
