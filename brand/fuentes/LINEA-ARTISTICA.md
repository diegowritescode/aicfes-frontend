# Línea artística: el que anota

Written for Diego, and for whoever generates or draws this character later.

## Qué es

Un notario, no un tutor.

Alguien que no te juzga, no te anima y no te enseña: **registra**. Tiene
una libreta y un lápiz, y su trabajo es anotar lo que pasó. Cuando
aciertas, lo anota. Cuando fallas, lo anota. La diferencia no está en
el gesto que te hace sino en cuánto le cuesta escribirlo.

Ese oficio es el que resuelve los tres problemas del personaje:

**El registro.** Un notario no puede ser infantil. Su trabajo es serio
por definición, así que la criatura puede ser tierna sin que el
conjunto se lea como caricatura.

**El peaje.** Si su trabajo es anotar, entonces tocar sin leer también
queda anotado. No regaña. Solo lo escribe. Eso incomoda más que un
regaño y no carga ni una palabra de culpa.

**La tutoría.** El análisis del fallo ya existe en el código
(`explicacionDe` en `movil/src/shared/pregunta/model/reglas.ts`). Si él
lo entrega, deja de ser una pantalla de resultados y pasa a ser él
leyéndote su propia libreta. Mismo contenido, origen distinto.

## Lo que NO es

- **No es un robot.** Ni tuercas, ni antenas, ni pantalla por cara, ni
  nada que diga "chatbot". Está quemado y además vende lo contrario de
  lo que queremos vender.
- **No es un animal reconocible.** Nadie debe poder decir "es un oso".
  Un animal se lee más tierno de lo que nos conviene, y amarra el
  diseño a la anatomía de una especie real.
- **No es un profesor.** No tiene autoridad sobre ti. No corrige, no
  explica de más, no felicita.
- **No sonríe de oreja a oreja.** Nunca. Ver la sección de registro
  emocional.

## Especie: criatura inventada

Sin especie real. Eso nos deja poner anatomía al servicio del oficio en
vez de al servicio de la zoología:

- **Ojos de más.** Dos para mirarte, o uno que mira la libreta mientras
  otro te mira a ti. Un escribano necesita leer y vigilar al mismo
  tiempo, y tener ojos para las dos cosas lo dice sin explicarlo.
- **Manos de más.** Una sostiene la libreta, otra el lápiz, y queda una
  libre para señalarte la línea que acabó de escribir.
- **Sin boca, o con boca mínima.** Una línea. Lo que expresa es la
  postura y los ojos, no la sonrisa. Una criatura sin boca grande no
  puede caer en "¡muy bien!".

No tiene por qué ser simétrica ni completa. Lo que la vuelve memorable
es que algo en su forma solo tiene sentido si su trabajo es anotar.

## Registro emocional: la escala entera

Esto es lo más importante del documento. El personaje tiene **cuatro
estados y ni uno más**, y el rango completo es mucho más estrecho de lo
que un personaje normal usaría.

| Estado | Qué hace | Qué NO hace |
|---|---|---|
| **En espera** | Quieto. Libreta cerrada o en el regazo. Parpadea. | No baila, no saluda, no te mira fijo. |
| **Acierto** | Anota rápido, un trazo. Sigue. | No celebra. No pulgar arriba. No confeti. |
| **Fallo** | Pausa. Frunce el ceño. Tacha y reescribe. Tarda más. | **No se decepciona. No suspira. No te mira.** |
| **Invocado** | Levanta la libreta y la gira hacia ti. | No se emociona porque le pediste ayuda. |

### La mueca del fallo, exacta

Diego la describió como "una mueca como de que nada mal aunque no
decepcionado", y ahí hay una distinción que vale el documento entero:

**Una mueca de desaprobación es una reacción a ti. Una mueca de
concentración es una reacción al dato.**

La segunda es la que queremos. Frunce el ceño como quien tacha y
reescribe, no como quien te mira mal. Fallar le da **más trabajo**, no
tristeza. La cabeza baja hacia la libreta, no hacia ti.

La prueba para saber si un dibujo del fallo está bien: **si en el
dibujo te está mirando, está mal.** En el fallo mira la libreta.

### Por qué tan estrecho

No es timidez de diseño. Sale de la evidencia que ya pesamos para este
producto:

- La gamificación con premios rinde g = 0,340 con intervalo de
  confianza que incluye el cero, y cae a g = 0,01 en estudiantes
  mayores (Li, Ma, Shi 2023). A los 16-17 años casi no sirve.
- Las recompensas externas por tarea empeoran la motivación propia,
  d = −0,36, y el efecto es peor en jóvenes (Deci, Koestner, Ryan 1999).
- Lo único con efecto claro y positivo es el **feedback informativo**,
  d = +0,33. Es decir: el contenido de la libreta, no la cara de nadie.

Y hay una razón específica del peaje: estamos **encima de Instagram sin
que nos llamaran**. Una criatura contenta en el momento en que alguien
no quiere vernos se lee como burla, y la app pasa de "me ayuda" a "me
jode". El personaje que celebra mientras estudias a la fuerza es el que
da rabia.

La regla que resume todo: **se celebra lo que costó, no lo que se
tocó.**

## Estilo de dibujo

- **Vectorial de formas llenas**, no línea fina. Tiene que leerse a
  48px y a pantalla completa.
- **Dos o tres colores de cuerpo**, no más. El morado de marca
  (`#8b5cf6`) es del sistema, no necesariamente de él; si él es morado
  también, desaparece contra el fondo.
- **Pensado para tema oscuro primero.** La app se abre de noche y en el
  bus. Una criatura clara sobre fondo oscuro, no al revés.
- **Sin degradados de más, sin sombras realistas, sin brillos 3D.** Eso
  envejece en dos años y además grita "mascota corporativa de 2015".
- **El lápiz y la libreta son parte de la silueta**, no accesorios
  pegados. Si quitas la libreta y la silueta sigue siendo reconocible,
  está bien; si la libreta parece puesta encima, está mal.

## Dónde aparece y dónde se calla

| Pantalla | Él |
|---|---|
| `peaje.tsx` | **Callado y quieto.** Esquina. No habla nunca aquí. |
| `entrenar.tsx` | Esquina. Anota. Clicable para pista. |
| `simulacro/` | Esquina, pequeño. Simulacros largos: presencia, no interrupción. |
| `repaso.tsx` | Él entrega el análisis. Aquí es donde "habla". |
| `inicio.tsx` | En espera. |
| `duelos.tsx` | Anota el resultado. No anima. |
| `contrarreloj.tsx` | Esquina. El cronómetro ya presiona; él no suma presión. |
| `moderacion.tsx` | **No aparece.** Pantalla de operación, no de producto. |

Dos reglas transversales:

**Nunca ocupa el centro durante una pregunta.** El contenido es la
pregunta. Él está en la esquina.

**Solo habla cuando lo invocan o cuando fallaste.** Eso ya está en el
código: `debeAbrirTutoria` abre solo al fallar y solo si el ítem tiene
algo útil que decir. El comentario de esa función dice por qué —
"abrir un panel cuyo primer mensaje estaría vacío le enseña al
estudiante que el panel es ruido". Eso es el personaje callándose
cuando no tiene nada anotado, escrito antes de que el personaje
existiera.

## El logo

Su cara es el logo. Decisión de Diego, con una condición que la hace
viable: **Saber Pro y las demás pruebas van en APKs distintas, con el
core compartido y cara propia.**

Eso quita la objeción que normalmente mata esta opción. Como la cara de
AICFES no tiene que servirle a un estudiante de 23 años, puede ser
completamente adolescente sin costo futuro.

Requisitos del ícono:

- Legible a **48px**. Prueba: redúcelo y si no sabes qué es, no sirve.
- Reconocible **sin la libreta**, porque a 48px la libreta no cabe.
- Funciona recortado en círculo (Android lo hace).

## Qué falta decidir

- El nombre. "AICFES" está abierto a cambio, y si cambia, puede cambiar
  también cómo se llama él.
- Si tiene nombre propio o nunca se nombra. Un personaje sin nombre es
  más frío y más fácil de respetar; uno con nombre es más querible.
- Su voz escrita: cuánto dice y con qué vocabulario, cuando entrega el
  análisis en `repaso.tsx`. Eso es texto, y se decide escribiéndolo, no
  dibujándolo.
