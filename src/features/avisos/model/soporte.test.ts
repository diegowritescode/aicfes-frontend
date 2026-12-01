import { describe, expect, it } from 'vitest';
import { clavePublicaABytes } from './soporte';

/**
 * The base64url conversion, which is where a subscription dies
 * silently.
 *
 * `pushManager.subscribe` takes bytes, the server sends base64url,
 * and getting it wrong fails with `InvalidAccessError` — a message
 * that says nothing about the cause. Worth pinning precisely
 * because nothing else will catch it.
 */
describe('la llave pública', () => {
  it('convierte base64url a los mismos bytes que base64', () => {
    /* `-` and `_` are the base64url substitutions for `+` and `/`.
       A conversion that forgets them produces bytes that are wrong
       in a few positions — enough to be rejected, not enough to
       look obviously broken. */
    const bytes = clavePublicaABytes('-_8');
    expect(Array.from(bytes)).toEqual([251, 255]);
  });

  it('una llave VAPID real da 65 bytes', () => {
    /* An uncompressed P-256 point: one marker byte plus two 32-byte
       coordinates. Any other length means the conversion is wrong,
       and 65 is the only length the push services accept. */
    const real =
      'BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM';
    expect(clavePublicaABytes(real).length).toBe(65);
  });
});
