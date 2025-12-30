

import { Routes, Route } from "react-router-dom";
import Splash from "@/ui/Splash";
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
          <ModeSelectScreen />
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
        <Route path="/dev/test-profiles" element={
          <ProtectedRoute>
            <DevTestProfiles />
          </ProtectedRoute>
        } />
      )}
    </Routes>
  );
}
