<div align="center">

<img src="brand/aicfes-logo.svg" alt="AICFES" height="64">

**Ponle precio a abrir Instagram.**

Preparación para el Saber 11 que te cobra, en preguntas, las apps que se
llevan tu tiempo de estudio.

[En vivo](https://aicfes.deviego.xyz) ·
[Descargar para Android](https://github.com/diegowritescode/aicfes-frontend/releases/latest) ·
[API](https://github.com/diegowritescode/aicfes-backend) ·
[Read in English](README.md)

</div>

---

## Qué es esto

Diego compró 1.118 PDFs en año y medio y abrió tres. El material nunca fue
el problema. Lo que faltaba era algo que lo parara en el momento exacto de
abrir Instagram.

Así que AICFES no es otro banco de preguntas. El banco de preguntas es la
mitad fácil. El producto es el peaje: tú escoges qué apps bloquear, y
cuando abres una, no se abre. Aparecen cinco preguntas de los temas que te
están costando a ti. Las contestas y entras quince minutos, de uso, no de
reloj.

No hay nota mínima. Fallar suma una pregunta, con un tope de ocho, así que
adivinar cuesta más que pensar. La explicación que sale después de cada una
es donde se aprende.

## Este repositorio

Dos productos, dos ramas, una marca.

| Rama | Qué es | Dónde corre |
|---|---|---|
| **`main`** | La web — React 18 + Vite | [aicfes.deviego.xyz](https://aicfes.deviego.xyz) |
| **`movil`** | La app de Android — React Native + Expo, en [`movil/`](movil/) | [Releases del APK](https://github.com/diegowritescode/aicfes-frontend/releases) |

El peaje solo existe en Android: pausar otra app no es algo que iOS permita
sin que Apple lo apruebe. Todo lo demás —entrenar, simulacros, duelos,
repasar errores— funciona en el navegador sin instalar nada.

Estás leyendo el README de la web. La app tiene el suyo:
[`movil/README.md`](movil/README.md) y
[`movil/ARQUITECTURA.md`](movil/ARQUITECTURA.md). El desarrollo activo de la
app va en la rama `movil`.

## Qué funciona hoy

Dicho sin adornos, porque un README que promete de más es peor que ninguno.

- **El peaje**, en Android, medido en un teléfono real — sin permiso de
  administrador de dispositivo.
- **Entrenar** — un área, secciones mezcladas o libre, de 1 a 20 preguntas.
- **Simulacros** que reflejan un Saber 11 real: cinco áreas con los pesos
  oficiales, escalados al tiempo que tenga el estudiante.
- **Duelos** — uno contra uno con un amigo, y contrarreloj con los 64
  segundos por pregunta del examen real.
- **Repaso** — cada pregunta que fallaste vuelve hasta que deje de fallar.
- **Pregunta del día**, logros, amigos, y un informe semanal que el modelo
  redacta con tus propios números.
- **Avisos del navegador** (Web Push) para duelos, rachas y recordatorios.
- **Todavía no está en Google Play.** El APK se instala desde la página de
  releases.
- **No hay app de iPhone.** Ver arriba.

## Stack

React 18 · TypeScript · Vite 5 · Tailwind · shadcn/ui · React Query ·
React Router · Zod · Three.js (la escena 3D de la landing) · Framer Motion ·
Vitest

**31.400 líneas** de TypeScript en `main`, **314 pruebas**, typecheck y lint
limpios en CI en cada push.

## Correrlo

Node 22 — con el que compila CI.

```bash
npm ci
cp .env.example .env.local    # apunta VITE_API_URL a la API
npm run dev                   # http://localhost:8080
```

```bash
npm run verificar             # typecheck + lint + pruebas, lo que corre CI
npm test                      # solo las pruebas
npm run build                 # bundle de producción
```

Necesitas [la API](https://github.com/diegowritescode/aicfes-backend)
corriendo para cualquier cosa más allá de la landing.

## Cómo está organizado

```
src/
  pages/              un archivo por ruta, 31 en total
  pages/landing/      la landing pública, con su escena 3D
  features/
    peaje/            el peaje: cuánto cuesta y qué desbloquea
    duelos/           duelos y presión de tiempo
    repaso/           repaso de errores
    panel/            las reglas y las cuentas del tablero
    avisos/           Web Push, y los cinco estados del navegador
    informe/          el informe semanal
  shared/ui/          tokens de diseño, átomos, organismos
brand/                logo, símbolo, íconos de la app y los scripts que los generan
movil/                la app de React Native, con su propio README
```

El código, los nombres de archivo y los commits están en español. El
producto es colombiano, sus estudiantes son colombianos, y las palabras del
dominio —peaje, simulacro, repaso— no tienen una traducción honesta al
inglés que un adolescente colombiano reconozca. La documentación es
bilingüe; el código no.

## Despliegue

Un bundle estático servido por un nginx sin privilegios, compilado una vez
en CI y desplegado por SHA del commit detrás de Traefik.

`VITE_API_URL` es un argumento de build, no una variable de entorno: un
bundle estático no tiene servidor del que leer configuración, así que el
origen de la API queda compilado dentro y la imagen es por ambiente.

## Documentación

[`docs/`](docs/README.md) tiene las notas de integración: qué espera la web
de la API, y cada página lleva la fecha en que se verificó contra el código
corriendo. La arquitectura y las decisiones viven en
[el repo de la API](https://github.com/diegowritescode/aicfes-backend/tree/main/docs).

## Marca

[`brand/`](brand/) tiene el logo, el símbolo, el favicon y los íconos de
Android, más los scripts que los generan desde la fuente. Ver
[`brand/README.md`](brand/README.md).

El símbolo es una **A con una barrera atravesada** — el peaje, que es el
producto entero en una forma.

## Licencia

**Todos los derechos reservados.** Ver [LICENSE](LICENSE). El código se
publica para que se pueda leer y revisar; no se publica para reutilizarlo.
AICFES es un producto en operación.
