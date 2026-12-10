// El motivo completo de los errores de Meta (09/12/2026): el texto de Meta suele ser genérico y el motivo real viene
// aparte. Los dos primeros reels de prueba volvieron "Application does not have permission for this action" y el
// motivo (la cuenta no llegaba a los 200 seguidores que pide Instagram) no quedó en ningún lado.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { motivoMeta } from '../../scripts/social/meta-errores.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { rechazoDePrueba } from '../../scripts/social/reels-prueba.mjs';

describe('Errores de Meta con el motivo completo', () => {
  it('suma el detalle para personas y los códigos al texto genérico', () => {
    const error = {
      message: 'Application does not have permission for this action',
      type: 'OAuthException',
      code: 10,
      error_subcode: 1234567, // de ejemplo: el real de este caso no lo vimos (sin el log)
      error_user_title: 'Trial Reel Not Enough Followers',
      error_user_msg: 'The instagram account does not meet the trial reel follower requirement to create trial reels.',
    };
    const motivo = motivoMeta(error, 403);
    expect(motivo).toContain('Application does not have permission for this action');
    expect(motivo).toContain('(Trial Reel Not Enough Followers: The instagram account does not meet');
    expect(motivo.endsWith('[10/1234567]')).toBe(true);
    // Sigue contando como rechazo de la prueba: la pieza sale como reel normal.
    expect(rechazoDePrueba(`POST https://graph.facebook.com/v23.0/***/media → ${motivo}`)).toBe(true);
  });

  it('sin detalle queda igual que antes', () => {
    expect(motivoMeta({ message: 'Invalid OAuth access token.', type: 'OAuthException', code: 190 }, 400)).toBe('Invalid OAuth access token.');
    expect(motivoMeta(undefined, 500)).toBe('500');
    expect(motivoMeta(null, 502)).toBe('502');
  });

  it('no repite el detalle si ya viene en el texto, y sirve para errores con código de texto (TikTok)', () => {
    expect(motivoMeta({ message: 'Trial Reel Not Enough Followers: sin seguidores', error_user_title: 'Trial Reel Not Enough Followers', error_user_msg: 'sin seguidores' })).toBe('Trial Reel Not Enough Followers: sin seguidores');
    expect(motivoMeta({ code: 'spam_risk_too_many_posts', message: '' }, 403)).toBe('spam_risk_too_many_posts');
  });
});
