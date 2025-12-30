import { useModeStore } from "../modes/modeStore";
import { SafetyCenter } from "../components/SafetyCenter";
import ProtectedRoute from "./ProtectedRoute";
import { useSearchParams } from "react-router-dom";


export default function SafetyCenterRoute() {
  const mode = useModeStore((s) => s.mode);
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("userId") || undefined;
  return (
    <ProtectedRoute>
      <SafetyCenter mode={mode ?? undefined} reportedUserId={userId} />
    </ProtectedRoute>
  );
}
