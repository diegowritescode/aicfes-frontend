import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Boton, Marco, Texto } from '@/shared/ui';
import type { FormaDePagina } from '@/shared/ui/organismos/Marco';
import { DashboardData, getDashboard } from '@/services/api';

/**
 * The frame, kept as a name the pages already call.
 *
 * The real layout is `shared/ui/organismos/Marco`. This file stays so
 * the six pages that import `Layout` keep working while they migrate
 * one at a time; it holds nothing but the rail's footer panel, which
 * needs the dashboard data and so cannot live in the design system.
 *
 * What it replaced: 270 lines with the destinations written out twice
 * — once as a sidebar, once as a horizontally-scrolling mobile strip
 * — which is how the sidebar ended up with a section called «IA y
 * recursos» containing nothing, and how the fourth destination ended
 * up off-screen on a phone until you dragged the strip.
 *
 * `forma` is passed straight through to `Marco`, which is where the
 * two page widths live. This file used to decide the width itself,
 * from a list of two route names — see `Marco` for why that went.
 */

/**
 * Level, streak and the week, at the bottom of the rail.
 *
 * Phones do not get this: it is context, not navigation, and the
 * bottom bar has room for five destinations and nothing else. The old
 * layout agreed by accident — the panel only existed in the sidebar —
 * and this makes it a decision.
 *
 * Every value is absent until it is known. The app shipped nine
 * screens that painted a zero where the honest answer was «we do not
 * know yet», and `isLoading === false` after a failed request looks
 * exactly like `isLoading === false` after an empty one.
 */
function PanelDeNivel() {
  const { isAuthenticated } = useAuth();
  const [datos, setDatos] = useState<DashboardData | null>(null);
  const [cargando, setCargando] = useState(true);
  /* Told apart from «loaded and empty» on purpose: the two look the
     same to a loading flag and mean opposite things on screen. */
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    let vivo = true;
    const cargar = async () => {
      const r = await getDashboard();
      if (!vivo) return;
      if (r.success && r.data) {
        setDatos(r.data);
        setFallo(false);
      } else {
        setFallo(true);
      }
      setCargando(false);
    };
    void cargar();
    const t = window.setInterval(cargar, 60000);
    return () => {
      vivo = false;
      window.clearInterval(t);
    };
  }, [isAuthenticated]);

  if (!isAuthenticated) return null;

  return (
    <div className="rounded-medio bg-capa-alta p-4">
      {cargando ? (
        <Texto estilo="apoyo">Cargando tu progreso…</Texto>
      ) : fallo || !datos ? (
        /* Not a zero. «No pudimos cargar» is the truth; «0 XP» is a
           claim about the learner that may be false. */
        <Texto estilo="apoyo">No pudimos cargar tu progreso.</Texto>
      ) : (
        <>
          <Texto estilo="opcion" como="p">
            Nivel {datos.level.level}
          </Texto>
          <Texto estilo="apoyo" className="mt-0.5">
            Te faltan {Math.max(0, datos.level.nextLevelXp - datos.level.currentXp)} XP para
            subir.
          </Texto>
          <dl className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-chico bg-capa p-2">
              <dt className="text-[10px] font-bold uppercase tracking-[0.07em] text-texto-apagado">
                Racha
              </dt>
              <dd className="text-[14px] font-semibold text-texto">
                {datos.streak.currentDays} días
              </dd>
            </div>
            <div className="rounded-chico bg-capa p-2">
              <dt className="text-[10px] font-bold uppercase tracking-[0.07em] text-texto-apagado">
                Semana
              </dt>
              <dd className="text-[14px] font-semibold text-texto">
                {Math.floor(datos.timeStudied.weekMinutes / 60) > 0
                  ? `${Math.floor(datos.timeStudied.weekMinutes / 60)}h ${datos.timeStudied.weekMinutes % 60}m`
                  : `${datos.timeStudied.weekMinutes}m`}
              </dd>
            </div>
          </dl>
        </>
      )}
      <div className="mt-4">
        <SalirDeLaSesion />
      </div>
    </div>
  );
}

function SalirDeLaSesion() {
  const { isAuthenticated, logout } = useAuth();
  const navegar = useNavigate();
  if (!isAuthenticated) return null;
  return (
    /* Full size, not `compacto`. 40px is for a button inside a row
       it does not own; the rail is a column with room to spare and
       this is the only control in it. */
    <Boton
      variante="contorno"
      alTocar={() => {
        logout();
        navegar('/login');
      }}
    >
      Cerrar sesión
    </Boton>
  );
}

export function Layout({
  children,
  forma,
  enTarea,
}: {
  children: ReactNode;
  /** What the page is for. See `FormaDePagina` in `Marco`. */
  forma?: FormaDePagina;
  /** One task, no navigation. A review session, for instance. */
  enTarea?: boolean;
}) {
  return (
    <Marco forma={forma} enTarea={enTarea} pieDelRiel={<PanelDeNivel />}>
      {children}
    </Marco>
  );
}
