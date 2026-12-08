# Assets de la marca

Generados el 26 de noviembre de 2026 desde el ícono aprobado, que a su
vez salió de la hoja de personaje repintada. El original de 1024 px
está en `../imagenes/` si hay que rehacerlos.

Los seis archivos se copiaron a `aicfes-frontend/movil/assets/`. Los
que había antes (plantilla de Expo) quedaron en `anteriores/`.

## Qué es cada uno

| Archivo | Tamaño | Para qué |
|---|---|---|
| `icon.png` | 1024 | iOS y el genérico. El ícono completo, sin transparencia. |
| `android-icon-background.png` | 1024 | Capa de atrás del adaptativo: morado liso `#605ccb`. |
| `android-icon-foreground.png` | 1024 | Capa de adelante: el personaje sobre transparente. |
| `android-icon-monochrome.png` | 1024 | Tema dinámico de Android 13+. Silueta blanca. |
| `favicon.png` | 48 | Pestaña del navegador. |
| `splash-icon.png` | 512 | Pantalla de carga, sobre `#605ccb`. |
| `notification-icon.png` | 96 | Barra de estado de Android. Silueta blanca sobre transparente. |

## Las decisiones que no son obvias

**El personaje va al 62 % en el adaptativo.** Android enmascara el 66 %
central del lienzo y además lo mueve en el efecto de paralaje. A tamaño
completo el launcher le corta la cabeza.

**El monocromo cala los ojos y la libreta.** Android lo tiñe de un solo
color, así que una silueta maciza sería un bulto sin cara. Lo que en el
ícono es oscuro aquí queda transparente, y el personaje se reconoce.

**El fondo del adaptativo pasó de `#E6F4FE` a `#605ccb`.** El celeste era
de la plantilla de Expo y no lo había tocado nadie: con el personaje
morado encima, el launcher mostraba dos fondos distintos según la forma
que aplicara.

**Se configuró `expo-splash-screen`,** que no estaba. `splash-icon.png`
existía en la carpeta pero ningún plugin lo usaba, así que la app abría
con la pantalla blanca por defecto.

**El ícono de notificación se dibujó, no se recortó.** Android lo pinta
a 24 dp y descarta todo el color, así que lo único que sobrevive es la
silueta: la libreta y el lápiz quedan como dos manchas sin forma y los
ojos se cierran. Es la cabeza sola, con los ojos calados más grandes de
lo natural, al 80 % del lienzo para dejar el margen que Android pide.
Verificado a 24 dp sobre fondo de barra de estado.

Antes de esto, `expo-notifications` estaba declarado sin opciones, así
que Android usaba el ícono de la app: al convertirlo a silueta salía un
cuadrado gris.

El canal `lightColor` también quedó en `#605ccb`. Android tiñe el ícono
pequeño por canal, y sin ese valor el sistema elegía su propio acento.

## Lo que falta

**Ícono de 180 px para iOS en web** (`apple-touch-icon`), si la versión
web llega a importar.
