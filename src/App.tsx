import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { TestProvider } from "@/context/TestContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PieConectado } from "@/components/Layout";
import { ProveedorDePieDelRiel } from "@/shared/ui";
import Dashboard from "./pages/Dashboard";
import GenerateMixed from "./pages/Generate";
import GenerateSpecial from "./pages/GenerateSpecial";
import Login from "./pages/Login";
import Landing from "./pages/landing/Landing";
import Register from "./pages/Register";
import Verificar from "./pages/Verificar";
import TimeTrial from "./pages/TimeTrial";
import Test from "./pages/Test";
import Results from "./pages/Results";
import Feedback from "./pages/Feedback";
import SimulacroInicio from "./pages/SimulacroInicio";
import Simulacro from "./pages/Simulacro";
import SimulacroResultados from "./pages/SimulacroResultados";
import NotFound from "./pages/NotFound";
import Repaso from "./pages/Repaso";
import Logros from "./pages/Logros";
import PreguntaDelDia from "./pages/PreguntaDelDia";
import Perfil from "./pages/Perfil";
import Duelos from "./pages/Duelos";
import RondaDeDuelo from "./pages/RondaDeDuelo";
import Jugador from "./pages/Jugador";
import Jugar from "./pages/Jugar";
import Amigos from "./pages/Amigos";
import Privacidad from "./pages/Privacidad";
import Bloqueados from "./pages/Bloqueados";
import Avatar from "./pages/Avatar";
import Peaje from "./pages/Peaje";
import Yo from "./pages/Yo";
import Materias from "./pages/Materias";
import Retos from "./pages/Retos";
import Informe from "./pages/Informe";
import Ajustes from "./pages/Ajustes";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <TestProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            {/* The rail's footer, provided once. Inside the router
                because it renders a `Link`, and above `Routes` so
                every page gets it — not just the two that used to go
                through `Layout`. */}
            <ProveedorDePieDelRiel pie={<PieConectado />}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/generacion-libre"
                element={<Navigate to="/generacion-especializada" replace />}
              />
              <Route
                path="/generacion-especializada"
                element={
                  <ProtectedRoute>
                    <GenerateSpecial />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/generacion-mixta"
                element={
                  <ProtectedRoute>
                    <GenerateMixed />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/contrarreloj"
                element={
                  <ProtectedRoute>
                    <TimeTrial />
                  </ProtectedRoute>
                }
              />
              <Route path="/login" element={<Login />} />
              <Route path="/registro" element={<Register />} />
              <Route path="/verificar" element={<Verificar />} />
              {/* English spelling kept as an alias: it is what
                  people type, and a 404 here loses a signup. */}
              <Route path="/register" element={<Navigate to="/registro" replace />} />
              <Route
                path="/test"
                element={
                  <ProtectedRoute>
                    <Test />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/results"
                element={
                  <ProtectedRoute>
                    <Results />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/feedback/:sessionId"
                element={
                  <ProtectedRoute>
                    <Feedback />
                  </ProtectedRoute>
                }
              />
              {/* The sitting: choosing one, running it, and its report.
                  Landing and Login have promised simulacros for months
                  with nothing behind the word. */}
              <Route
                path="/simulacro"
                element={
                  <ProtectedRoute>
                    <SimulacroInicio />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/simulacro/:id"
                element={
                  <ProtectedRoute>
                    <Simulacro />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/simulacro/:id/resultados"
                element={
                  <ProtectedRoute>
                    <SimulacroResultados />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/repaso"
                element={
                  <ProtectedRoute>
                    <Repaso />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/logros"
                element={
                  <ProtectedRoute>
                    <Logros />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/pregunta-del-dia"
                element={
                  <ProtectedRoute>
                    <PreguntaDelDia />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/perfil"
                element={
                  <ProtectedRoute>
                    <Perfil />
                  </ProtectedRoute>
                }
              />
              {/* «Yo»: who you are, and how much of everything else
                  there is. The app has had this tab since its
                  redesign; the web had only the alias form at
                  `/perfil`, so there was no page that answered «who
                  am I here». The four below are the rooms it opens;
                  each was a block crushed into another screen. */}
              <Route
                path="/yo"
                element={
                  <ProtectedRoute>
                    <Yo />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/materias"
                element={
                  <ProtectedRoute>
                    <Materias />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/retos"
                element={
                  <ProtectedRoute>
                    <Retos />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/informe"
                element={
                  <ProtectedRoute>
                    <Informe />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ajustes"
                element={
                  <ProtectedRoute>
                    <Ajustes />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/duelos"
                element={
                  <ProtectedRoute>
                    <Duelos />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/duelos/:id"
                element={
                  <ProtectedRoute>
                    <RondaDeDuelo />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/jugador/:id"
                element={
                  <ProtectedRoute>
                    <Jugador />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/jugar"
                element={
                  <ProtectedRoute>
                    <Jugar />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/amigos"
                element={
                  <ProtectedRoute>
                    <Amigos />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/privacidad"
                element={
                  <ProtectedRoute>
                    <Privacidad />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bloqueados"
                element={
                  <ProtectedRoute>
                    <Bloqueados />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/avatar"
                element={
                  <ProtectedRoute>
                    <Avatar />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/peaje"
                element={
                  <ProtectedRoute>
                    <Peaje />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </ProveedorDePieDelRiel>
          </BrowserRouter>
        </TestProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
