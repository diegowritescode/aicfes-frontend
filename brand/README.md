# Marca de AICFES

**El símbolo: la A que se levanta.** El travesaño de la A es una barrera de peaje levantada, con su luz encendida: estudiaste, pasa. Diego lo eligió el 29 de noviembre de 2026 entre tres propuestas (están en `options/`).

## Archivos

| Archivo | Para qué |
|---|---|
| `aicfes-logo.svg`, `aicfes-logo-white.svg` | Logo horizontal: el símbolo y la palabra en curvas de Nunito Black. Fondo claro y fondo oscuro. |
| `aicfes-mark.svg`, `aicfes-mark-white.svg` | Solo el símbolo, en 64×64. |
| `favicon.svg` | Favicon que cambia sus colores con el tema del navegador, para que la barra oscura no desaparezca en una pestaña oscura. |
| `icons/icon.png` | Ícono de la app, 1024×1024, con fondo morado. |
| `icons/android-icon-foreground.png`, `android-icon-background.png`, `android-icon-monochrome.png` | Ícono adaptativo de Android. El símbolo ocupa el 60 % central, dentro del 66 % seguro, y la versión monocroma sirve para los íconos temáticos de Android. |
| `icons/splash-icon.png` | Pantalla de carga, sobre el fondo `#f7f6fc`. |
| `icons/notification-icon.png` | Ícono de notificación, blanco y transparente, de 96×96. |
| `icons/favicon.png` | 192×192, para `apple-touch-icon` y PWA. |
| `aicfes-marca.png` | La hoja de marca completa. |

Los nombres de `icons/` son los mismos de `movil/assets/`, así que se pueden copiar encima. Ese cambio lo hace quien trabaja la app, con el permiso de Diego.

## Color

- Acento `#6a57e0`
- Tinta `#1a1a24`
- Luz `#34d399`: solo el punto del símbolo
- Fondo `#f7f6fc`
- Lila, para fondos oscuros, `#b3a8ff`
- Ganado `#258055` y Fallo `#b4701c`: los de la app

## Tipografía

| Fuente | Para qué |
|---|---|
| Nunito Black | Títulos y logo, la misma de la app. |
| Instrument Serif en cursiva | Una frase de acento por título. |
| Inter | Texto. |
| JetBrains Mono | Etiquetas y cifras pequeñas. |

Todas tienen licencia OFL y se sirven con Fontsource, sin Google Fonts.

## Reglas

- No deformar el símbolo ni cambiar el ángulo de la barra.
- El punto siempre en `#34d399`, salvo en la versión monocroma.
- Margen mínimo alrededor del símbolo: el diámetro del punto.
- Tamaño mínimo: 16 px.
- Sobre fondos oscuros, usar la versión `-white`: patas lila y barra blanca.

## Regenerar

```bash
# opentype.js y @fontsource/nunito instalados en <tools>
node brand/build-brand.mjs <tools>
node brand/render-brand.cjs brand <ruta a una instalación de playwright>
```
