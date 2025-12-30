import { EducationCenter } from "../components/EducationCenter";
import ProtectedRoute from "./ProtectedRoute";
import { useSearchParams } from "react-router-dom";
import type { ModeKey } from "../config/modeConfig";

export default function EducationCenterRoute() {
  const [searchParams] = useSearchParams();
  const raw = searchParams.get("mode") ?? undefined;
  const mode = raw ? (raw as ModeKey) : undefined;
  return (
    <ProtectedRoute>
      <EducationCenter mode={mode} />
    </ProtectedRoute>
  );
}
