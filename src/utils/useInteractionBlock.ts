import { useEffect, useState } from "react";
import { isBlocked } from "../utils/safetyActions";
import { useAuth } from "../contexts/AuthContext";

export function useInteractionBlock(otherUserId: string | null | undefined) {
  const { user } = useAuth();
  const [blocked, setBlocked] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    async function check() {
      if (!user?.id || !otherUserId) {
        setBlocked(false);
        return;
      }
      try {
        const result = await isBlocked(user.id, otherUserId);
        if (mounted) setBlocked(result);
      } catch {
        if (mounted) setBlocked(false);
      }
    }
    check();
    return () => { mounted = false; };
  }, [user?.id, otherUserId]);

  return blocked;
}
