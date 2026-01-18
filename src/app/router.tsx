

import { Routes, Route, useNavigate } from "react-router-dom";
import Splash from "@/ui/Splash";
import CuffingSplash from "../modes/CuffingSplash";
import ThirstSplash from "../modes/ThirstSplash";
import VibeSplash from "../modes/VibeSplash";
import CuffingMode from "../modes/CuffingMode";
import { ModeSelectPage } from "./components/mode-select/ModeSelectPage";

function CuffingSplashRoute() {
  const navigate = useNavigate();
  return (
    <CuffingSplash onComplete={() => {
      // Persist last-mode client-side to avoid GateRouter falling back to another mode
      try {
        localStorage.setItem('lastMode', 'cuffing');
        const override = { mode: 'cuffing', ts: Date.now() };
        sessionStorage.setItem('modeOverride', JSON.stringify(override));
      } catch (e) {}
      // Diagnostic
      // eslint-disable-next-line no-console
      console.debug('[CuffingSplashRoute] Enter pressed — routing to /cuffing (modeOverride=cuffing, ts set)');
      navigate('/cuffing', { replace: true });
    }} />
  );
}
function ThirstSplashRoute() {
  const navigate = useNavigate();
  return (
    <ThirstSplash onComplete={() => {
      try {
        localStorage.setItem('lastMode', 'thirst');
        const override = { mode: 'thirst', ts: Date.now() };
        sessionStorage.setItem('modeOverride', JSON.stringify(override));
      } catch (e) {}
      // eslint-disable-next-line no-console
      console.debug('[ThirstSplashRoute] Enter pressed — routing to /thirst (modeOverride=thirst, ts set)');
      navigate('/thirst', { replace: true });
    }} />
  );
}
function VibeSplashRoute() {
  const navigate = useNavigate();
  return (
    <VibeSplash onComplete={() => {
      try {
        localStorage.setItem('lastMode', 'vibe');
        const override = { mode: 'vibe', ts: Date.now() };
        sessionStorage.setItem('modeOverride', JSON.stringify(override));
      } catch (e) {}
      // eslint-disable-next-line no-console
      console.debug('[VibeSplashRoute] Enter pressed — routing to /vibe (modeOverride=vibe, ts set)');
      navigate('/vibe', { replace: true });
    }} />
  );
}
import { LoginPage } from "../auth/LoginPage";
import GateRouter from "./GateRouter";
import OnboardingFlow from "../onboarding/OnboardingFlow";
import ModeSelectScreen from "../modes/ModeSelect";
import CuffingPage from "../modes/CuffingPage";
import { VibePage } from "../modes/vibe";
import ThirstPage from "../modes/ThirstPage";
import AuthenticatedLayout from "./AuthenticatedLayout";
import ProtectedRoute from "./ProtectedRoute";
import { EducationCenter } from "../components/EducationCenter";
import { SafetyCenter } from "../components/SafetyCenter";
import SettingsScreen from "./SettingsScreen";
import DevTestProfiles from "../pages/DevTestProfiles";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Splash />} />

      <Route path="/login" element={<LoginPage />} />

      <Route path="/gate" element={<GateRouter />} />

      <Route path="/onboarding/*" element={
        <ProtectedRoute>
          <OnboardingFlow />
        </ProtectedRoute>
      } />

      <Route path="/mode-select" element={
        <ProtectedRoute>
          <ModeSelectPage />
        </ProtectedRoute>
      } />

      <Route path="/cuffing/*" element={
        <ProtectedRoute>
          <AuthenticatedLayout>
            <CuffingPage />
          </AuthenticatedLayout>
        </ProtectedRoute>
      } />

      <Route path="/vibe/*" element={
        <ProtectedRoute>
          <AuthenticatedLayout>
            <VibePage />
          </AuthenticatedLayout>
        </ProtectedRoute>
      } />

      <Route path="/thirst/*" element={
        <ProtectedRoute>
          <AuthenticatedLayout>
            <ThirstPage />
          </AuthenticatedLayout>
        </ProtectedRoute>
      } />

      <Route path="/safety" element={
        <ProtectedRoute>
          <AuthenticatedLayout>
            <SafetyCenter />
          </AuthenticatedLayout>
        </ProtectedRoute>
      } />

      <Route path="/education" element={
        <ProtectedRoute>
          <AuthenticatedLayout>
            <EducationCenter />
          </AuthenticatedLayout>
        </ProtectedRoute>
      } />

      <Route path="/settings" element={
        <ProtectedRoute>
          <AuthenticatedLayout>
            <SettingsScreen />
          </AuthenticatedLayout>
        </ProtectedRoute>
      } />

      {import.meta.env.DEV === true && (
        <>
        <Route path="/dev/test-profiles" element={
          <ProtectedRoute>
            <DevTestProfiles />
          </ProtectedRoute>
        } />

        {/* DEV-only: quick entry points to mode splashes (no auth wrapper) */}
        <Route path="/cuffing-splash" element={<CuffingSplashRoute />} />
        <Route path="/thirst-splash" element={<ThirstSplashRoute />} />
        <Route path="/vibe-splash" element={<VibeSplashRoute />} />

        {/* DEV-only: unprotected Mode Select preview (for design QA) */}
        <Route path="/dev/mode-select" element={<ModeSelectScreen />} />

        {/* DEV-only: preview the Figma Cuffing page */}
        <Route path="/dev/cuffing-mode" element={<CuffingMode />} />
        </>
      )}
    </Routes>
  );
}
