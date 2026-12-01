<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/aicfes-mark-white.svg" />
  <img src="brand/aicfes-mark.svg" width="76" alt="AICFES" />
</picture>

# AICFES

**Ponle precio a abrir Instagram.**

Preparación para el Saber 11 que te cobra, en preguntas, las apps que se
llevan tu tiempo de estudio.

[![CI](https://github.com/diegowritescode/aicfes-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/diegowritescode/aicfes-frontend/actions/workflows/ci.yml)
[![En vivo](https://img.shields.io/badge/en%20vivo-aicfes.deviego.xyz-5643cf)](https://aicfes.deviego.xyz)
[![Android](https://img.shields.io/github/v/release/diegowritescode/aicfes-frontend?label=android&color=34d399)](https://github.com/diegowritescode/aicfes-frontend/releases/latest)
[![Pruebas](https://img.shields.io/badge/pruebas-314-7a69ec)](src/)
[![Licencia](https://img.shields.io/badge/licencia-propietaria-555)](LICENSE)

[**En vivo**](https://aicfes.deviego.xyz) ·
[Descargar para Android](https://github.com/diegowritescode/aicfes-frontend/releases/latest) ·
[La API](https://github.com/diegowritescode/aicfes-backend) ·
[Documentación](docs/README.md) ·
[Read in English](README.md)

<img src="docs/assets/readme/landing.jpg" alt="La landing de AICFES: un escritorio en 3D con un celular junto al portátil, y el titular «Instagram siempre gana. Hasta que le pones peaje.»" width="100%" />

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

## Cómo funciona el peaje

```mermaid
flowchart LR
    A["Abres Instagram"] --> B{"¿Está en tu<br/>lista de bloqueadas?"}
    B -->|no| Z((Se abre))
    B -->|sí| C["5 preguntas<br/>de los temas que<br/>más te cuestan"]
    C --> D{"¿Contestaste?"}
    D -->|mal| E["+1 pregunta<br/>hasta 8"]
    E --> C
    D -->|todas| F["15 minutos<br/>de uso, no de reloj"]
    F --> Z
    C -.->|cada respuesta| G[("Tu banco de errores<br/>alimenta las preguntas<br/>de mañana")]
```

No hay nota mínima: contestar es lo que paga. Fallar suma una pregunta en
vez de dejarte encerrado, así que adivinar cuesta más que pensar, y la
explicación que sale después de cada una es donde se aprende. El tiempo
solo corre mientras la app bloqueada está abierta: cierras Instagram a los
tres minutos y los otros doce siguen siendo tuyos.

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

## Qué recibe un estudiante

| Dónde | Qué hace |
|---|---|
| **El peaje** | Solo Android. Tú escoges las apps; abrir una cuesta cinco preguntas de los temas que más fallas, y da quince minutos de uso |
| **Entrenar** | Un área, secciones mezcladas o libre: de 1 a 20 preguntas, con la explicación después de cada una |
| **Simulacros** | La forma de un Saber 11 real: cinco áreas con sus pesos oficiales, escaladas a tu tiempo, calificadas con el área más floja primero |
| **Duelos** | Uno contra uno con un amigo, asíncrono, y contrarreloj con los 64 segundos por pregunta del examen real |
| **Repaso** | Cada pregunta que fallaste vuelve hasta que deje de fallar |
| **Pregunta del día** | Una al día, con una racha que perdona un día perdido |
| **El informe semanal** | El modelo redacta la prosa; la API calcula cada número |
| **Avisos** | Web Push en el navegador y nativos en la app: duelos, rachas, recordatorios |
| **Amigos** | Un grafo donde lo que un menor ve de otro es opt-in, no el valor por defecto |

## Pantallas

<table>
  <tr>
    <td valign="top"><img src="docs/assets/readme/login.jpg" width="430" alt="La pantalla de entrar, con una barrera de peaje que sube a medida que se llenan los campos" /><br/><sub><b>Entrar.</b> La barrera es la metáfora del propio producto: cada campo que llenas prende una luz verde, y con las dos en verde sube. La misma forma del peaje, sin las preguntas.</sub></td>
    <td valign="top"><img src="docs/assets/readme/landing-phone.jpg" width="205" alt="La landing en ancho de celular" /><br/><sub><b>En ancho de celular.</b> Donde están los estudiantes. La escena 3D mide el hueco real entre el titular y los pasos, en vez de asumir una fracción de la pantalla.</sub></td>
  </tr>
</table>

## En números

- **774 pruebas** entre los dos repos: 314 aquí, 460 en
  [la API](https://github.com/diegowritescode/aicfes-backend) — typecheck y
  lint limpios en CI en cada push.
- **31 rutas** y 31.400 líneas de TypeScript en `main`; otras 31.600 en la
  app de Android.
- **37 registros de decisión** en el
  [`docs/adr`](https://github.com/diegowritescode/aicfes-backend/tree/main/docs/adr)
  de la API, cada uno con su contexto, las alternativas y lo que se aceptó.
- **25 tablas**, con cada migración verificada en CI para construir el
  esquema desde cero sin desviarse de él.
- **6 plantillas SVG paramétricas** para las figuras: el modelo nombra una y
  entrega valores, nunca dibuja.
- **2 jobs de CI** aquí, web y móvil, en cada pull request.

## Tecnología

![React](https://img.shields.io/badge/React_18-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_5-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![React Query](https://img.shields.io/badge/React_Query-FF4154?style=flat-square&logo=reactquery&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=flat-square&logo=zod&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=flat-square&logo=framer&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-000020?style=flat-square&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![Web Push](https://img.shields.io/badge/Web_Push-FF6F00?style=flat-square&logo=googlechrome&logoColor=white)
![nginx](https://img.shields.io/badge/nginx-009639?style=flat-square&logo=nginx&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)
![Traefik](https://img.shields.io/badge/Traefik-24A1C1?style=flat-square&logo=traefikproxy&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)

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

| Quiero | Leer |
|---|---|
| entender qué es AICFES y hacia dónde va | [Visión de producto](https://github.com/diegowritescode/aicfes-backend/blob/main/docs/VISION_PRODUCTO.md) |
| entender cómo está construido | [Arquitectura](https://github.com/diegowritescode/aicfes-backend/blob/main/docs/ARQUITECTURA.md) |
| saber qué espera la web de la API | [`docs/`](docs/README.md) |
| conocer cada tabla y quién la escribe | [Modelo de datos](https://github.com/diegowritescode/aicfes-backend/blob/main/docs/MODELO-DE-DATOS.md) |
| desplegarlo, o entender el servidor | [Infraestructura](https://github.com/diegowritescode/aicfes-backend/blob/main/docs/INFRAESTRUCTURA.md) |
| saber por qué algo es como es | [Registros de decisión](https://github.com/diegowritescode/aicfes-backend/tree/main/docs/adr) |
| compilar la app, o leer su arquitectura | [`movil/README.md`](movil/README.md) |

Cada página de [`docs/`](docs/README.md) lleva la fecha en que se verificó
contra el código corriendo. Una nota que dice «desactualizado» vale más que
una página ordenada: estas se leen cuando algo no funciona, y una respuesta
equivocada pero verosímil cuesta más que una faltante.

## Marca

[`brand/`](brand/) tiene el logo, el símbolo, el favicon y los íconos de
Android, más los scripts que los generan desde la fuente. Ver
[`brand/README.md`](brand/README.md).

El símbolo es una **A con una barrera atravesada** — el peaje, que es el
producto entero en una forma.

<details>
<summary><b>Estado, pieza por pieza</b></summary>

| Pieza | Estado |
|---|---|
| Entrenar, simulacros, repaso de errores | en producción, web y Android |
| El peaje en Android | medido en un teléfono real, sin permiso de administrador de dispositivo |
| Duelos y contrarreloj | en producción; el defecto del duelo vencido se arregló el 1 dic 2026 |
| Pregunta del día, logros, amigos, privacidad | en producción |
| Informe semanal escrito por el modelo | en producción; la API calcula cada número |
| Web Push | en producción: una suscripción por navegador, cuatro preferencias |
| Vista de escritorio, la sección «Yo», avisos | desplegado el 30 nov 2026 |
| Landing, marca y tipografía nueva | en producción desde el 29 nov 2026 |
| Google Play | todavía no; el APK se instala desde la página de releases |
| iPhone | no es posible sin que Apple apruebe pausar otras apps |

</details>

## Licencia

**Todos los derechos reservados.** Ver [LICENSE](LICENSE). El código se
publica para que se pueda leer y revisar; no se publica para reutilizarlo.
AICFES es un producto en operación.
