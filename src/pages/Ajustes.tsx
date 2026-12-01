import { useNavigate } from 'react-router-dom';
import { Marco, Boton, FilaEnlace, Tarjeta, Texto } from '@/shared/ui';
import { useAuth } from '@/context/AuthContext';
import { PanelDeAvisos } from '@/features/avisos/components/PanelDeAvisos';

/**
 * Settings, which are not a section of any other screen.
 *
 * Diego asked for this by name in the app: the account controls had
 * been scattered through «Yo» among the progress sections, so
 * looking for «where do I change my name» meant scrolling past the
 * streak, the level and the missions.
 *
 * Two deliberate differences from the app's version:
 *
 *  - **No «Bloquear apps».** The toll runs on Android and cannot run
 *    in a browser — a tab cannot see what other apps are open, let
 *    alone pause one. `/peaje` explains that rather than offering a
 *    switch that would do nothing.
 *  - **No «Denuncias».** Moderation needs a moderator flag the
 *    web's auth does not carry. It is not hidden behind a disabled
 *    row: a control that is permanently off is worse than its
 *    absence, because it reads as broken rather than as not
 *    applicable.
 *
 * The daily reminder DOES exist here now, under «Avisos», and it is
 * weaker than the app's on purpose: a browser notification only
 * arrives while a browser is running, so a laptop closed at six
 * never gets the seven o'clock nudge. The switch says so on its own
 * line rather than letting somebody discover it by silence.
 *
 * The email lives here and nowhere else. It is the one field that
 * identifies the account off-app, and it has no business on a screen
 * a learner shows a friend.
 */
export default function Ajustes() {
  const { user, logout } = useAuth();
  const navegar = useNavigate();

  return (
    <Marco forma="lectura">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <Texto estilo="titulo-grande" como="h1">
            Ajustes
          </Texto>
          {user?.email ? <Texto estilo="apoyo">{user.email}</Texto> : null}
        </div>

        <section className="flex flex-col gap-3">
          <Texto estilo="rotulo" como="h2">
            Mi cuenta
          </Texto>
          <div className="rounded-tarjeta bg-capa p-2">
            <FilaEnlace a="/perfil" titulo="Mi nombre y mi descripción">
              Lo que ven los demás de ti.
            </FilaEnlace>
            <FilaEnlace a="/avatar" titulo="Mi avatar">
              Escoge una figura y su color.
            </FilaEnlace>
            <FilaEnlace a="/privacidad" titulo="Privacidad">
              Quién puede encontrarte y retarte.
            </FilaEnlace>
            <FilaEnlace a="/bloqueados" titulo="Bloqueados">
              Las personas que no pueden contactarte.
            </FilaEnlace>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <Texto estilo="rotulo" como="h2">
            Avisos
          </Texto>
          <PanelDeAvisos />
        </section>

        <section className="flex flex-col gap-3">
          <Texto estilo="rotulo" como="h2">
            Estudio
          </Texto>
          <div className="rounded-tarjeta bg-capa p-2">
            {/* A link to the explanation, not a switch. The toll is
                the one thing this app does that a browser cannot. */}
            <FilaEnlace a="/peaje" titulo="Cobrarle a Instagram">
              Solo en la app de Android. Aquí te explicamos por qué.
            </FilaEnlace>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <Texto estilo="rotulo" como="h2">
            Sesión
          </Texto>
          <Tarjeta className="flex flex-col items-start gap-3">
            <Texto estilo="apoyo">
              Cerrar sesión no borra nada. Tu progreso te espera cuando vuelvas a entrar.
            </Texto>
            <Boton
              variante="contorno"
              ancho={false}
              alTocar={() => {
                logout();
                navegar('/login');
              }}
            >
              Cerrar sesión
            </Boton>
          </Tarjeta>
        </section>
      </div>
    </Marco>
  );
}
