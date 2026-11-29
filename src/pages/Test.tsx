import { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTest } from '@/context/TestContext';
import { AnswerKey } from '@/types/icfes';
import { QuestionSkeleton } from '@/components/LoadingSkeleton';
import { Modal } from '@/components/Modal';
import { Button } from '@/components/ui/button';
import { Enunciado } from '@/components/examen/Enunciado';
import { OpcionRespuesta, EstadoOpcion } from '@/components/examen/OpcionRespuesta';
import { BarraExamen } from '@/components/examen/BarraExamen';
import { PanelExplicacion } from '@/components/examen/PanelExplicacion';
import { ModalTutoria } from '@/components/examen/ModalTutoria';
import { marcarTutoriaResuelta } from '@/services/api';
import { API_BASE_URL, getStoredAuth, heartbeatStudySession, startStudySession } from '@/services/api';

const LETRAS = ['A', 'B', 'C', 'D'] as const;

export default function Test() {
  const navigate = useNavigate();
  const {
    questions,
    currentQuestionIndex,
    selectedAnswer,
    answersHistory,
    isTestActive,
    selectAnswer,
    confirmAnswer,
    nextQuestion,
    reintentarPregunta,
    getCurrentQuestion,
    isLastQuestion,
    testStartTime,
    testArea,
    testDifficulty,
    testTopic,
    testMode,
    studySessionId,
    setStudySessionId,
    timeLimitSeconds,
  } = useTest();

  const [respondida, setRespondida] = useState(false);
  /* Which option holds the group's tab stop.

     Was derived from `selectedAnswer`, which worked while choosing
     and answering were two steps. They are one now: deriving it
     would mean the focus could only move by answering, so arrow
     keys would submit. It resets to A on every question. */
  const [letraFoco, setLetraFoco] = useState<AnswerKey>('A');
  const [elapsedTime, setElapsedTime] = useState(0);
  const [confirmarSalida, setConfirmarSalida] = useState(false);
  const [tutoriaAbierta, setTutoriaAbierta] = useState(false);
  /* The option that opened the tutor. Kept apart from selectedAnswer,
     which gets cleared on a retry while the conversation is still
     about the original mistake. */
  const [opcionTutoria, setOpcionTutoria] = useState<AnswerKey | null>(null);
  const heartbeatIntervalRef = useRef<number | null>(null);
  const hasTimedOutRef = useRef(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const lastTickRef = useRef<number | null>(null);
  const opcionesRef = useRef<Record<string, HTMLButtonElement | null>>({});

  const currentQuestion = getCurrentQuestion();

  // Redirect if no active test
  useEffect(() => {
    if (!isTestActive || questions.length === 0) {
      navigate('/generacion-especializada');
    }
  }, [isTestActive, questions.length, navigate]);

  // Timer
  useEffect(() => {
    if (!isTestActive) return;
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isTestActive]);

  useEffect(() => {
    if (!isTestActive || !testStartTime) return;
    if (studySessionId) return;

    let isMounted = true;
    const sessionMode = testMode === 'contrarreloj' ? 'contrarreloj' : 'test';
    const start = async () => {
      const result = await startStudySession({
        mode: sessionMode,
        area: testArea || undefined,
        dificultad: testDifficulty || undefined,
        tema: testTopic || undefined,
        startedAt: testStartTime.toISOString(),
      });
      if (!isMounted) return;
      if (result.success && result.data?.sessionId) {
        setStudySessionId(result.data.sessionId);
      }
    };
    start();
    return () => {
      isMounted = false;
    };
  }, [isTestActive, testStartTime, testArea, testDifficulty, testTopic, testMode, studySessionId, setStudySessionId]);

  useEffect(() => {
    if (!studySessionId || !testStartTime) return;

    const sendHeartbeat = () => {
      const elapsedSeconds = Math.max(
        0,
        Math.floor((Date.now() - testStartTime.getTime()) / 1000)
      );
      heartbeatStudySession(studySessionId, { elapsedSeconds }).catch(() => {});
    };

    const sendFinalHeartbeat = () => {
      const elapsedSeconds = Math.max(
        0,
        Math.floor((Date.now() - testStartTime.getTime()) / 1000)
      );
      heartbeatStudySession(studySessionId, {
        elapsedSeconds,
        endedAt: new Date().toISOString(),
      }).catch(() => {});
    };

    sendHeartbeat();
    heartbeatIntervalRef.current = window.setInterval(sendHeartbeat, 60000);

    return () => {
      sendFinalHeartbeat();
      if (heartbeatIntervalRef.current) {
        clearInterval(heartbeatIntervalRef.current);
        heartbeatIntervalRef.current = null;
      }
    };
  }, [studySessionId, testStartTime]);

  useEffect(() => {
    if (!studySessionId || !testStartTime) return;

    const sendKeepaliveHeartbeat = () => {
      const elapsedSeconds = Math.max(
        0,
        Math.floor((Date.now() - testStartTime.getTime()) / 1000)
      );
      const auth = getStoredAuth();
      const token = auth?.token;
      if (!token) return;
      fetch(`${API_BASE_URL}/api/study-sessions/${studySessionId}/heartbeat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ elapsedSeconds, endedAt: new Date().toISOString() }),
        keepalive: true,
      }).catch(() => {});
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        sendKeepaliveHeartbeat();
      }
    };

    window.addEventListener('pagehide', sendKeepaliveHeartbeat);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('pagehide', sendKeepaliveHeartbeat);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [studySessionId, testStartTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const remainingSeconds = useMemo(() => {
    if (!timeLimitSeconds) return null;
    return Math.max(0, timeLimitSeconds - elapsedTime);
  }, [timeLimitSeconds, elapsedTime]);

  /* The ticking clock plays only in contrarreloj, where the learner
     opted into a timed drill and the sound is the point. It is kept
     exactly as it was. */
  useEffect(() => {
    if (!timeLimitSeconds || testMode !== 'contrarreloj') return;
    if (remainingSeconds === null || remainingSeconds <= 0) return;
    if (document.visibilityState !== 'visible') return;
    if (lastTickRef.current === remainingSeconds) return;

    lastTickRef.current = remainingSeconds;
    const isTock = remainingSeconds % 2 === 0;
    const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioContextRef.current) {
      audioContextRef.current = new AudioCtx();
    }
    const ctx = audioContextRef.current;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    const isUrgent = remainingSeconds <= 10;
    osc.frequency.value = isTock ? (isUrgent ? 760 : 520) : (isUrgent ? 620 : 420);
    const baseGain = isUrgent ? 0.09 : 0.04;
    gain.gain.setValueAtTime(baseGain, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (isUrgent ? 0.08 : 0.06));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (isUrgent ? 0.09 : 0.07));
  }, [remainingSeconds, timeLimitSeconds, testMode]);

  useEffect(() => {
    return () => {
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    if (!timeLimitSeconds) return;
    if (remainingSeconds === null) return;
    if (remainingSeconds > 0) return;
    if (hasTimedOutRef.current) return;
    hasTimedOutRef.current = true;
    setRespondida(true);
    navigate('/results');
  }, [remainingSeconds, timeLimitSeconds, navigate]);

  const bloqueado = respondida || (timeLimitSeconds !== null && remainingSeconds === 0);

  /**
   * Answering, in one step.
   *
   * This used to be two: `handleAnswerClick` recorded the choice and
   * a «Responder» button revealed the verdict. The app removed that
   * same pattern, because the screen that launches a drill promises
   * «Sabes al instante si acertaste» and a confirm step makes the
   * promise false. One attempt, the verdict at once: letting a
   * learner keep trying until the border turns green teaches the
   * border, not the question.
   *
   * Takes the letter rather than reading `selectedAnswer`, because
   * `selectAnswer` is async state and the submit used to run against
   * the previous render's value.
   */
  const responder = useCallback(
    (letra: AnswerKey) => {
      if (bloqueado) return;
      selectAnswer(letra);

    /* Getting it right after being tutored closes that conversation.
       Recorded separately from a first-try correct answer: "lo sacó
       tras explicárselo" is a different thing to know about a learner
       than "lo sabía". */
      if (
        opcionTutoria &&
        currentQuestion?.id &&
        letra === currentQuestion.respuesta_correcta
      ) {
        void marcarTutoriaResuelta(currentQuestion.id);
        setOpcionTutoria(null);
      }

      /* `confirmAnswer` reads the answer the context just took, so
         the order here matters: select, then confirm. */
      confirmAnswer(letra);
      setRespondida(true);
    },
    [bloqueado, selectAnswer, confirmAnswer, opcionTutoria, currentQuestion]
  );

  const handleNext = useCallback(() => {
    setRespondida(false);
    /* Back to A. Without this the tab stop stays on the letter the
       last question was answered with, so the next question opens
       with a different option focused each time. */
    setLetraFoco('A');
    if (isLastQuestion()) {
      navigate('/results');
    } else {
      nextQuestion();
    }
  }, [isLastQuestion, navigate, nextQuestion]);

  /**
   * Keyboard.
   *
   * A–D answer, the same as clicking: the letter IS the answer now,
   * so a key that only selected would behave differently from the
   * mouse on the same screen.
   *
   * Arrows move the focus and nothing else. A radiogroup that
   * ignores arrow keys is broken by every accessibility guideline
   * there is — but arrowing used to call `selectAnswer`, and with
   * one-step answering that would submit an answer the learner was
   * only scrolling past. Moving focus is what arrows are for.
   *
   * Enter answers whatever has focus, which is how a radio works.
   *
   * The shortcuts are printed on screen: a feature nobody can
   * discover is not a feature.
   */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!currentQuestion || bloqueado) return;
      const objetivo = e.target as HTMLElement | null;
      if (objetivo && /^(INPUT|TEXTAREA|SELECT)$/.test(objetivo.tagName)) return;

      const key = e.key.toLowerCase();
      if (['a', 'b', 'c', 'd'].includes(key)) {
        e.preventDefault();
        const letra = key.toUpperCase() as AnswerKey;
        opcionesRef.current[letra]?.focus();
        responder(letra);
        return;
      }

      if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        const paso = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
        const actual = LETRAS.indexOf(letraFoco);
        const letra = LETRAS[(actual + paso + LETRAS.length) % LETRAS.length];
        /* Focus only. Answering here would submit an option the
           learner is reading past. */
        setLetraFoco(letra);
        opcionesRef.current[letra]?.focus();
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        responder(letraFoco);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [currentQuestion, bloqueado, letraFoco, responder]);

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-fondo p-4 lg:p-8">
        <QuestionSkeleton />
      </div>
    );
  }

  const lastAnswer = answersHistory[answersHistory.length - 1];
  const acerto = lastAnswer?.isCorrect ?? false;

  const estadoDe = (letra: AnswerKey): EstadoOpcion => {
    if (!respondida) return 'pendiente';
    if (letra === currentQuestion.respuesta_correcta) return 'correcta';
    if (letra === selectedAnswer) return 'elegida-mal';
    return 'descartada';
  };

  return (
    <div className="flex min-h-screen flex-col bg-fondo">
      <BarraExamen
        numero={currentQuestionIndex + 1}
        total={questions.length}
        tiempo={formatTime(elapsedTime)}
        limite={timeLimitSeconds ?? null}
        restante={
          remainingSeconds !== null
            ? { texto: formatTime(remainingSeconds), segundos: remainingSeconds }
            : null
        }
        onSalir={() => setConfirmarSalida(true)}
      />

      {/* Spoken once when a minute is left, for anyone who cannot see
          the bar turn red. */}
      <p aria-live="assertive" className="sr-only">
        {remainingSeconds !== null && remainingSeconds <= 60 && remainingSeconds > 55
          ? 'Queda un minuto.'
          : ''}
      </p>

      {/* 640px: wider than the 560 of `control.anchoMaximo`, which
          is a column of prose, and narrower than the template's 768.
          This screen carries a stimulus, sometimes a figure, and
          four option rows — at 560 the options wrapped to three
          lines, at 768 the stem ran past a comfortable measure. */}
      <main className="mx-auto w-full max-w-[640px] flex-1 px-4 py-6 sm:py-8">
        <div className="space-y-5">
          <Enunciado item={currentQuestion} />

          <div
            role="radiogroup"
            aria-label={`Opciones de la pregunta ${currentQuestionIndex + 1}`}
            className="space-y-3"
          >
            {LETRAS.map((letra) => (
              <OpcionRespuesta
                key={letra}
                letra={letra}
                texto={currentQuestion.opciones[letra]}
                elegida={selectedAnswer === letra}
                estado={estadoDe(letra)}
                bloqueada={bloqueado}
                esFoco={letraFoco === letra}
                onElegir={() => responder(letra)}
                refBoton={(nodo) => {
                  opcionesRef.current[letra] = nodo;
                }}
              />
            ))}
          </div>

          {respondida && selectedAnswer ? (
            <PanelExplicacion
              item={currentQuestion}
              elegida={selectedAnswer}
              acerto={acerto}
              esUltima={isLastQuestion()}
              onSiguiente={handleNext}
              onRepasar={
                currentQuestion.id
                  ? () => {
                      setOpcionTutoria(selectedAnswer);
                      setTutoriaAbierta(true);
                    }
                  : undefined
              }
            />
          ) : (
            /* No «Responder» button. The click is the answer, so a
               button to submit what was already answered has nothing
               to do. What is left is the shortcut hint, which was
               implemented and entirely invisible before — a feature
               nobody can discover is not a feature. */
            <p className="pt-1 text-[13px] text-texto-apagado">
              Teclas{' '}
              <kbd className="rounded-chico border border-linea bg-capa px-1.5 py-0.5 font-mono text-[11px] text-texto">
                A
              </kbd>
              –
              <kbd className="rounded-chico border border-linea bg-capa px-1.5 py-0.5 font-mono text-[11px] text-texto">
                D
              </kbd>{' '}
              para responder, flechas para moverte
            </p>
          )}
        </div>
      </main>

      {tutoriaAbierta && currentQuestion.id && opcionTutoria ? (
        <ModalTutoria
          itemId={currentQuestion.id}
          opcionElegida={opcionTutoria}
          /* Only what is needed to re-read the question. The correct
             answer is deliberately not among these fields: the panel
             exists so the learner thinks it through again. */
          pregunta={{
            area: currentQuestion.area,
            contexto: currentQuestion.contexto,
            pregunta: currentQuestion.pregunta,
            opciones: currentQuestion.opciones,
            tieneFigura: Boolean(currentQuestion.figura),
            figuraAlt: currentQuestion.figura?.alt,
          }}
          onSaltar={() => setTutoriaAbierta(false)}
          onReintentar={() => {
            setTutoriaAbierta(false);
            /* Back to the same question, options live again. The first
               answer stays recorded: what the learner knew before the
               explanation is the honest measure, and overwriting it
               would make the profile read better than the student. */
            setRespondida(false);
            setLetraFoco('A');
            reintentarPregunta();
          }}
        />
      ) : null}

      {/* Leaving used to be a single unguarded click on the logo. */}
      <Modal
        open={confirmarSalida}
        onOpenChange={setConfirmarSalida}
        title="¿Salir del examen?"
        description={`Vas en la pregunta ${currentQuestionIndex + 1} de ${questions.length}. Si sales ahora, pierdes este intento.`}
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmarSalida(false)}>
              Seguir respondiendo
            </Button>
            <Button variant="destructive" onClick={() => navigate('/dashboard')}>
              Salir y perder el intento
            </Button>
          </>
        }
      />
    </div>
  );
}
