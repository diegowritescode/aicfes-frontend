import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ErrorAlert } from '@/components/ErrorAlert';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTest } from '@/context/TestContext';
import { Area, Dificultad, AREA_LABELS, DIFICULTAD_LABELS } from '@/types/icfes';
import { getTimeTrialModes, startTimeTrial, TimeTrialMode } from '@/services/api';
import { Timer } from 'lucide-react';
import { TimeTrialModesSkeleton } from '@/components/LoadingSkeleton';
import {
  cuerpoDeRonda,
  rondaPedida,
  temaLegible,
} from '@/features/informe/model/ronda-del-plan';

const AREAS: Area[] = ['MAT', 'LC', 'CN', 'SOC', 'ING'];
/** The real exam: 270 minutes for 254 questions. Every mode is read
 *  against this, so "45 segundos" becomes "19 menos que el examen". */
const SEGUNDOS_EXAMEN_REAL = 64;
const DIFICULTADES: Dificultad[] = ['facil', 'media', 'alta'];

export default function TimeTrial() {
  const navigate = useNavigate();
  const [parametros] = useSearchParams();
  const { startTest, setStudySessionId } = useTest();

  /* `/contrarreloj?area=MAT&tema=ángulos` — what the weekly plan's
     «Practicar» button links to. Until this existed the screen read
     no parameters at all, so the plan could not be made actionable
     here: the link would have opened an empty chooser and the
     learner would have had to find the topic themselves, which is
     the thing the plan is for. */
  const delPlan = rondaPedida(parametros);

  const [modes, setModes] = useState<TimeTrialMode[]>([]);
  const [isStarting, setIsStarting] = useState(false);
  const [isLoadingModes, setIsLoadingModes] = useState(true);
  const [error, setError] = useState<{ code?: string; message: string } | null>(null);

  const [customArea, setCustomArea] = useState<Area | ''>('');
  const [customDifficulty, setCustomDifficulty] = useState<Dificultad | ''>('');
  const [customTime, setCustomTime] = useState(10);
  const [customQuestions, setCustomQuestions] = useState(10);

  /* Started from the plan, once. `useRef` and not state: this must
     not fire twice if anything re-renders before the request
     answers, and a second round would charge the learner for a
     drill they did not ask for. */
  const yaArranco = useRef(false);

  const arrancarDelPlan = useCallback(async () => {
    if (!delPlan || yaArranco.current) return;
    yaArranco.current = true;

    setError(null);
    setIsStarting(true);
    const result = await startTimeTrial(cuerpoDeRonda(delPlan));
    setIsStarting(false);

    if (!result.success || !result.data) {
      /* Named, not swallowed. A learner who clicked «Practicar
         ángulos» and landed on the generic chooser would think the
         plan did nothing; this says the round could not start and
         leaves the chooser below as the way forward. */
      setError(
        result.error ?? {
          message: `No pudimos abrir la práctica de ${temaLegible(delPlan.tema)}.`,
        },
      );
      return;
    }

    setStudySessionId(result.data.sessionId);
    startTest(result.data.items, delPlan.area, {
      mode: 'contrarreloj',
      sessionId: result.data.sessionId,
      dificultad: 'media',
      timeLimitSeconds: result.data.timeLimitSeconds,
    });
    navigate('/test');
  }, [delPlan, navigate, setStudySessionId, startTest]);

  useEffect(() => {
    void arrancarDelPlan();
  }, [arrancarDelPlan]);

  const cargarModos = useCallback(async () => {
    setError(null);
    setIsLoadingModes(true);
    const result = await getTimeTrialModes();
    setIsLoadingModes(false);
    if (!result.success || !result.data) {
      setError(result.error || { message: 'No se pudieron cargar los retos.' });
      return;
    }
    setModes(result.data);
  }, []);

  useEffect(() => {
    void cargarModos();
  }, [cargarModos]);

  const handleStartMode = async (mode: TimeTrialMode) => {
    setError(null);
    setIsStarting(true);
    const result = await startTimeTrial({ modeId: mode.id });
    setIsStarting(false);
    if (!result.success || !result.data) {
      setError(result.error || { message: 'No se pudo iniciar contrarreloj.' });
      return;
    }
    setStudySessionId(result.data.sessionId);
    startTest(result.data.items, mode.area || null, {
      mode: 'contrarreloj',
      sessionId: result.data.sessionId,
      dificultad: mode.dificultad || null,
      timeLimitSeconds: result.data.timeLimitSeconds,
    });
    navigate('/test');
  };

  const handleStartCustom = async () => {
    if (!customArea || !customDifficulty) {
      setError({ message: 'Selecciona área y dificultad para tu contrarreloj.' });
      return;
    }
    setError(null);
    setIsStarting(true);
    const result = await startTimeTrial({
      custom: {
        area: customArea,
        dificultad: customDifficulty,
        timeLimitSeconds: Math.max(1, customTime) * 60,
        questions: Math.max(1, customQuestions),
      },
    });
    setIsStarting(false);
    if (!result.success || !result.data) {
      setError(result.error || { message: 'No se pudo iniciar contrarreloj.' });
      return;
    }
    setStudySessionId(result.data.sessionId);
    startTest(result.data.items, customArea, {
      mode: 'contrarreloj',
      sessionId: result.data.sessionId,
      dificultad: customDifficulty,
      timeLimitSeconds: result.data.timeLimitSeconds,
    });
    navigate('/test');
  };

  /* How long each question gets is the number that decides whether a
     challenge is hard. The learner had to work it out themselves. */
  const segundosPorPregunta = useMemo(() => {
    if (customQuestions < 1) return null;
    return Math.round((customTime * 60) / customQuestions);
  }, [customTime, customQuestions]);


  const formatoPorPregunta = (segundos: number | null) => {
    if (segundos === null) return null;
    if (segundos < 60) return `${segundos} s por pregunta`;
    const min = Math.floor(segundos / 60);
    const resto = segundos % 60;
    return resto === 0
      ? `${min} min por pregunta`
      : `${min} min ${resto} s por pregunta`;
  };

  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-4 py-8 lg:py-10">
        <header className="mb-6">
          <h1 className="text-[1.75rem] leading-tight font-extrabold tracking-tight text-texto">
            Contrarreloj
          </h1>
          <p className="mt-1.5 max-w-xl text-[14.5px] leading-relaxed text-texto-apagado">
            Responda contra el reloj, como el día del examen. Si se acaba el tiempo, la
            práctica termina donde iba.
          </p>
          {/* Worth saying plainly: the questions are not random. Someone
              who sees Matemáticas four rounds running should know it is
              deliberate, not a broken shuffle. */}
          <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-texto-apagado">
            Las preguntas salen de donde más está fallando. Cada ronda ajusta lo que le
            toca después.
          </p>
        </header>

        {/* The speed bonus is real: the backend pays
            speedFactor * preguntas * 4 extra XP, but only once accuracy
            reaches half. The old card said "si terminas antes del
            límite con buena precisión", which hid the threshold — a
            learner could race through, score 40% and wonder where the
            bonus went. */}
        <p className="mb-4 rounded-medio bg-ganado-suave px-4 py-3 text-[13px] leading-relaxed text-texto">
          <span className="font-semibold">Bono por velocidad:</span> si acierta al menos la
          mitad, gana XP extra por cada minuto que le sobre. Por debajo de la mitad no hay
          bono, así que corra solo hasta donde pueda responder bien.
        </p>

        {/* The exam screen plays a ticking clock in this mode. Starting
            audio the learner did not ask for is a WCAG 1.4.2 problem;
            the least we can do is say so before they start. */}
        <p className="mb-6 flex items-start gap-2 rounded-medio bg-fallo-suave px-4 py-3 text-[13px] leading-relaxed text-texto">
          <Timer aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-fallo" />
          Este modo lleva un tic-tac que se oye mientras responde. Baje el volumen si
          prefiere practicar en silencio.
        </p>

        {error ? (
          <div className="mb-6">
            <ErrorAlert
              title="No pudimos iniciar"
              message={error.message}
              code={error.code}
              onRetry={() => void cargarModos()}
            />
          </div>
        ) : null}

        <section>
          <h2 className="mb-3 text-[16px] font-bold tracking-tight text-texto">
            Retos listos
          </h2>

          {isLoadingModes ? (
            <TimeTrialModesSkeleton />
          ) : modes.length === 0 ? (
            <div className="rounded-medio border border-dashed border-borde-control bg-capa-alta px-6 py-10 text-center">
              <p className="text-[14px] text-texto-apagado">
                No hay retos disponibles en este momento.
              </p>
              <button
                type="button"
                onClick={() => void cargarModos()}
                className="mt-4 inline-flex min-h-control items-center rounded-pildora border border-borde-control px-5 text-[13.5px] font-semibold text-texto
                  transition-colors hover:bg-capa-alta
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco"
              >
                Volver a buscar
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {modes.map((mode) => {
                const porPregunta =
                  mode.segundosPorPregunta ??
                  Math.round(mode.timeLimitSeconds / mode.questions);
                /* Every mode is worth understanding against one number:
                   what the real exam gives. "45 segundos" means nothing
                   on its own; "19 menos que el examen" is the whole
                   point of the mode. */
                const diferencia = porPregunta - SEGUNDOS_EXAMEN_REAL;
                return (
                  <li key={mode.id}>
                    <div className="flex flex-col gap-3 rounded-medio border border-linea bg-capa p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {mode.nivel ? (
                            <span className="rounded-pildora bg-acento-suave px-2.5 py-0.5 text-[11px] font-bold text-acento-texto">
                              Nivel {mode.nivel}
                            </span>
                          ) : null}
                          <h3 className="text-[15px] font-bold text-texto">{mode.title}</h3>
                        </div>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-texto-apagado">
                          {mode.description}
                        </p>
                        <p className="mt-2 text-[12.5px] font-semibold text-texto-apagado">
                          {Math.round(mode.timeLimitSeconds / 60)} min ·{' '}
                          {mode.questions} preguntas · {formatoPorPregunta(porPregunta)}
                        </p>
                        <p className="mt-1 text-[12px] text-texto-apagado">
                          {diferencia === 0 ? (
                            <span className="font-semibold text-acento-texto">
                              El mismo tiempo que da el examen
                            </span>
                          ) : diferencia > 0 ? (
                            `${diferencia} segundos más que el examen`
                          ) : (
                            <span className="font-semibold text-fallo">
                              {Math.abs(diferencia)} segundos menos que el examen
                            </span>
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleStartMode(mode)}
                        disabled={isStarting}
                        className="min-h-control shrink-0 rounded-pildora bg-acento px-6 py-2.5 text-[14px] font-semibold text-white
                          shadow-[0_6px_20px_-6px_hsl(var(--acento))] transition-transform hover:scale-[1.02]
                          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2
                          disabled:cursor-not-allowed disabled:bg-capa-alta disabled:border-[1.5px] disabled:border-borde-control disabled:text-texto-apagado disabled:shadow-none disabled:hover:scale-100"
                      >
                        {isStarting ? 'Preparando…' : 'Empezar'}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="mt-8 rounded-medio border border-linea bg-capa p-6">
          <h2 className="text-[16px] font-bold tracking-tight text-texto">
            O arme el suyo
          </h2>
          <p className="mt-1 text-[13px] text-texto-apagado">
            Elija cuánto tiempo y cuántas preguntas.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="tt-area" className="text-[13px] font-medium text-texto">
                Área
              </Label>
              <Select value={customArea} onValueChange={(value) => setCustomArea(value as Area)}>
                <SelectTrigger id="tt-area" className="mt-1.5">
                  <SelectValue placeholder="Elija un área" />
                </SelectTrigger>
                <SelectContent>
                  {AREAS.map((area) => (
                    <SelectItem key={area} value={area}>
                      {AREA_LABELS[area]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="tt-dif" className="text-[13px] font-medium text-texto">
                Qué tan difícil
              </Label>
              <Select
                value={customDifficulty}
                onValueChange={(value) => setCustomDifficulty(value as Dificultad)}
              >
                <SelectTrigger id="tt-dif" className="mt-1.5">
                  <SelectValue placeholder="Elija el nivel" />
                </SelectTrigger>
                <SelectContent>
                  {DIFICULTADES.map((d) => (
                    <SelectItem key={d} value={d}>
                      {DIFICULTAD_LABELS[d]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="tt-min" className="text-[13px] font-medium text-texto">
                Minutos en total
              </Label>
              <Input
                id="tt-min"
                className="mt-1.5"
                type="number"
                min={1}
                value={customTime}
                onChange={(event) => setCustomTime(parseInt(event.target.value) || 1)}
              />
            </div>

            <div>
              <Label htmlFor="tt-n" className="text-[13px] font-medium text-texto">
                Cuántas preguntas
              </Label>
              <Input
                id="tt-n"
                className="mt-1.5"
                type="number"
                min={1}
                value={customQuestions}
                onChange={(event) => setCustomQuestions(parseInt(event.target.value) || 1)}
              />
            </div>
          </div>

          {/* The pace, worked out for them. This is the number that
              decides whether the challenge is hard. */}
          <p aria-live="polite" className="mt-4 text-[13.5px] font-semibold text-texto-apagado">
            {segundosPorPregunta !== null ? `Le quedan ${formatoPorPregunta(segundosPorPregunta)}` : ''}
          </p>

          <button
            type="button"
            onClick={handleStartCustom}
            disabled={isStarting || !customArea || !customDifficulty}
            className="mt-5 w-full rounded-pildora bg-acento px-7 py-3.5 text-[15px] font-semibold text-white
              shadow-[0_6px_20px_-6px_hsl(var(--acento))] transition-transform hover:scale-[1.01]
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco focus-visible:ring-offset-2
              disabled:cursor-not-allowed disabled:bg-capa-alta disabled:border-[1.5px] disabled:border-borde-control disabled:text-texto-apagado disabled:shadow-none disabled:hover:scale-100"
          >
            {isStarting
              ? 'Preparando…'
              : !customArea || !customDifficulty
                ? 'Elija un área y un nivel'
                : `Empezar: ${customQuestions} preguntas en ${customTime} min`}
          </button>
        </section>
      </div>
    </Layout>
  );
}
