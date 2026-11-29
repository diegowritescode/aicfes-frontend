import React, { createContext, useContext, useState, useCallback, useRef, ReactNode } from 'react';
import { IcfesItem, AnswerKey, AnswerRecord, Area, Dificultad } from '@/types/icfes';
import { getServerNow } from '@/lib/serverTime';
import { letraQueSeResponde, registrarRespuesta } from '@/shared/examen/respuesta';

interface TestState {
  questions: IcfesItem[];
  currentQuestionIndex: number;
  selectedAnswer: AnswerKey | null;
  answersHistory: AnswerRecord[];
  isTestActive: boolean;
  testArea: Area | null;
  testDifficulty: Dificultad | null;
  testTopic: string | null;
  testMode: 'generacion_libre' | 'contrarreloj' | 'test' | null;
  studySessionId: string | null;
  timeLimitSeconds: number | null;
  testStartTime: Date | null;
}

interface TestContextValue extends TestState {
  startTest: (
    questions: IcfesItem[],
    area: Area | null,
    options?: {
      dificultad?: Dificultad | null;
      tema?: string | null;
      mode?: 'generacion_libre' | 'contrarreloj' | 'test';
      sessionId?: string | null;
      timeLimitSeconds?: number | null;
    }
  ) => void;
  selectAnswer: (answer: AnswerKey) => void;
  /** The letter being answered. Explicit so a caller that selects
      and confirms in one handler cannot race its own state. */
  confirmAnswer: (answer?: AnswerKey) => void;
  nextQuestion: () => void;
  /** Back to the same question after tutoring, without advancing. */
  reintentarPregunta: () => void;
  resetTest: () => void;
  getCurrentQuestion: () => IcfesItem | null;
  isLastQuestion: () => boolean;
  setStudySessionId: (sessionId: string | null) => void;
  getResults: () => {
    total: number;
    correct: number;
    incorrect: number;
    accuracy: number;
    answersHistory: AnswerRecord[];
    area: Area | null;
  };
}

const STORAGE_KEY = 'aicfes_test_state_v1';

const initialState: TestState = {
  questions: [],
  currentQuestionIndex: 0,
  selectedAnswer: null,
  answersHistory: [],
  isTestActive: false,
  testArea: null,
  testDifficulty: null,
  testTopic: null,
  testMode: null,
  studySessionId: null,
  timeLimitSeconds: null,
  testStartTime: null,
};

function loadStateFromSession(): TestState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw) as TestState & { testStartTime?: string };
    return {
      ...parsed,
      testStartTime: parsed.testStartTime ? new Date(parsed.testStartTime) : null,
    };
  } catch (e) {
    console.warn('Failed to load test state from sessionStorage', e);
    return initialState;
  }
}

function saveStateToSession(state: TestState) {
  try {
    const toStore = {
      ...state,
      testStartTime: state.testStartTime ? state.testStartTime.toISOString() : undefined,
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
  } catch (e) {
    console.warn('Failed to save test state to sessionStorage', e);
  }
}

const TestContext = createContext<TestContextValue | undefined>(undefined);

export function TestProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TestState>(() => loadStateFromSession());
  /* When the current question first appeared. A ref rather than state:
     a clock held in state would re-render the question on every tick,
     while someone is trying to read it. */
  const inicioPreguntaRef = useRef<number | null>(Date.now());

  const startTest = useCallback((
    questions: IcfesItem[],
    area: Area | null,
    options?: {
      dificultad?: Dificultad | null;
      tema?: string | null;
      mode?: 'generacion_libre' | 'contrarreloj' | 'test';
      sessionId?: string | null;
      timeLimitSeconds?: number | null;
    }
  ) => {
    inicioPreguntaRef.current = Date.now();
    const newState: TestState = {
      questions,
      currentQuestionIndex: 0,
      selectedAnswer: null,
      answersHistory: [],
      isTestActive: true,
      testArea: area,
      testDifficulty: options?.dificultad ?? null,
      testTopic: options?.tema ?? null,
      testMode: options?.mode ?? 'test',
      studySessionId: options?.sessionId ?? null,
      timeLimitSeconds: options?.timeLimitSeconds ?? null,
      testStartTime: getServerNow(),
    };
    setState(newState);
    saveStateToSession(newState);
  }, []);

  const selectAnswer = useCallback((answer: AnswerKey) => {
    setState((prev) => {
      const next = { ...prev, selectedAnswer: answer };
      saveStateToSession(next);
      return next;
    });
  }, []);

  const confirmAnswer = useCallback((answer?: AnswerKey) => {
    setState((prev) => {
      /* The caller's letter wins over the stored one.

         Answering is one step now — a click selects AND confirms —
         so `selectAnswer` and this run in the same handler. Two
         `setState` calls in one tick are queued, not applied in
         sequence, so reading `prev.selectedAnswer` here could see
         the PREVIOUS question's letter and record the wrong answer.
         Passing the letter removes the race instead of hoping the
         order holds. */
      const elegida = letraQueSeResponde(answer, prev.selectedAnswer);
      if (!elegida) return prev;

      const record: AnswerRecord = registrarRespuesta({
        pregunta: prev.questions[prev.currentQuestionIndex],
        indice: prev.currentQuestionIndex,
        letra: elegida,
        inicio: inicioPreguntaRef.current,
        ahora: Date.now(),
      });

      const next = {
        ...prev,
        /* Kept in sync: the panel below reads `selectedAnswer` to
           show which option was chosen, and it must be this one. */
        selectedAnswer: elegida,
        answersHistory: [...prev.answersHistory, record],
      };
      saveStateToSession(next);
      return next;
    });
  }, []);

  const nextQuestion = useCallback(() => {
    inicioPreguntaRef.current = Date.now();
    setState((prev) => {
      const next = {
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1,
        selectedAnswer: null,
      };
      saveStateToSession(next);
      return next;
    });
  }, []);

  /* The first answer is already recorded and still counts: what the
     learner knew before the explanation is the honest measure. This
     only clears the selection so they can work through it again, and
     restarts the clock so the retry is timed on its own. */
  const reintentarPregunta = useCallback(() => {
    inicioPreguntaRef.current = Date.now();
    setState((prev) => {
      const next = { ...prev, selectedAnswer: null };
      saveStateToSession(next);
      return next;
    });
  }, []);

  const setStudySessionId = useCallback((sessionId: string | null) => {
    setState((prev) => {
      const next = { ...prev, studySessionId: sessionId };
      saveStateToSession(next);
      return next;
    });
  }, []);

  const resetTest = useCallback(() => {
    setState(initialState);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      /* ignore */
    }
  }, []);

  const getCurrentQuestion = useCallback(() => {
    return state.questions[state.currentQuestionIndex] || null;
  }, [state.questions, state.currentQuestionIndex]);

  const isLastQuestion = useCallback(() => {
    return state.currentQuestionIndex >= state.questions.length - 1;
  }, [state.currentQuestionIndex, state.questions.length]);

  const getResults = useCallback(() => {
    const total = state.answersHistory.length;
    const correct = state.answersHistory.filter((a) => a.isCorrect).length;
    const incorrect = total - correct;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    return {
      total,
      correct,
      incorrect,
      accuracy,
      answersHistory: state.answersHistory,
      area: state.testArea,
    };
  }, [state.answersHistory, state.testArea]);

  return (
    <TestContext.Provider
      value={{
        ...state,
        startTest,
        selectAnswer,
        confirmAnswer,
        nextQuestion,
        reintentarPregunta,
        resetTest,
        getCurrentQuestion,
        isLastQuestion,
        setStudySessionId,
        getResults,
      }}
    >
      {children}
    </TestContext.Provider>
  );
}

export function useTest() {
  const context = useContext(TestContext);
  if (!context) {
    throw new Error('useTest must be used within a TestProvider');
  }
  return context;
}
