import { describe, expect, it } from 'vitest';
import { explicar } from './errores';
import { MINIMO_CLAVE, claveLista, correoListo, cuantasVerdes, luz, repeticion } from './luces';

describe('las luces de la barrera', () => {
  it('ámbar gana a verde, verde gana al foco', () => {
    expect(luz({ listo: true, malo: true, enFoco: true })).toBe('wrong');
    expect(luz({ listo: true, enFoco: true })).toBe('ok');
    expect(luz({ listo: false, enFoco: true })).toBe('next');
    expect(luz({ listo: false, enFoco: false })).toBe('off');
  });

  it('la contraseña se prende con el mínimo que exige el servidor, en entrar y en crear', () => {
    /* aicfes-backend/src/auth/dto/login.schema.ts y register.schema.ts: z.string().min(8). */
    expect(MINIMO_CLAVE).toBe(8);
    expect(claveLista('1234567')).toBe(false);
    expect(claveLista('12345678')).toBe(true);
  });

  it('el correo necesita arroba y dominio, y no le importan los espacios de los bordes', () => {
    expect(correoListo('ana@correo.co')).toBe(true);
    expect(correoListo('  ana@correo.co ')).toBe(true);
    expect(correoListo('ana@correo')).toBe(false);
    expect(correoListo('ana correo.co')).toBe(false);
    expect(correoListo('')).toBe(false);
  });

  it('la repetición se pone ámbar en la primera letra distinta, no al final', () => {
    expect(repeticion('secreto1', '')).toBe('vacia');
    expect(repeticion('secreto1', 'sec')).toBe('va-bien');
    expect(repeticion('secreto1', 'sex')).toBe('distinta');
    expect(repeticion('secreto1', 'secreto1')).toBe('igual');
    expect(repeticion('secreto1', 'secreto12')).toBe('distinta');
  });

  it('cuenta solo las verdes', () => {
    expect(cuantasVerdes(['ok', 'wrong', 'next', 'ok', 'off'])).toBe(2);
  });
});

describe('lo que dice un error', () => {
  it('nunca muestra el inglés del servidor', () => {
    for (const code of ['INVALID_CREDENTIALS', 'EMAIL_IN_USE', 'VALIDATION_ERROR', 'LOGIN_ERROR', 'REGISTER_ERROR', 'OTRO']) {
      const falla = explicar({ code, message: 'Email or password is incorrect.' }, 'entrar');
      expect(falla.mensaje).not.toMatch(/email|password|incorrect|invalid|network/i);
    }
  });

  it('credenciales malas culpan a los dos campos, porque el servidor no dice cuál', () => {
    expect(explicar({ code: 'INVALID_CREDENTIALS', message: '' }, 'entrar').culpa).toBe('ambos');
  });

  it('sin respuesta del servidor ninguna luz se pone ámbar: los datos no tenían la culpa', () => {
    expect(explicar({ code: 'LOGIN_ERROR', message: 'Network Error' }, 'entrar').culpa).toBeNull();
    expect(explicar(undefined, 'crear').culpa).toBeNull();
  });

  it('un código desconocido se muestra, para que una captura de pantalla diga qué pasó', () => {
    expect(explicar({ code: 'RARO', message: 'x' }, 'crear').codigo).toBe('RARO');
    expect(explicar({ code: 'INVALID_CREDENTIALS', message: 'x' }, 'entrar').codigo).toBeUndefined();
  });
});
