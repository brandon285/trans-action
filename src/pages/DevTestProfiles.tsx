


import React from "react";
import { useAuthStore } from "../authStore";
import { useNavigate } from "react-router-dom";
import type { UserId } from "../types/UserId";




const TEST_USER_ID: UserId = "4968286f-d3b3-4366-af9f-e2025e34b1b4";
const testUser: { id: UserId; email: string; name: string } = {
  id: TEST_USER_ID,
  email: "dev@trans-action.app",
  name: "Dev Test User"
};
const DevTestProfiles: React.FC = () => {
  const { user, hydrated } = useAuthStore();
  const navigate = useNavigate();

  if (!import.meta.env.DEV) return null;

  if (!hydrated) {
    return <div>Loading auth state...</div>;
  }
  if (hydrated && !user) {
    return <div>Not authenticated</div>;
  }

  return (
    <div>
      <h2>Authenticated</h2>
      <div>User ID: {user?.id}</div>
      <div>
        <h3>Test User Loaded</h3>
        {/* Only use displayUserId for UI, never for routing or DB */}
        <div>
          Test User ID: {(() => {
            const displayUserId = `${testUser.id.slice(0, 4)}…${testUser.id.slice(-4)}`;
            return displayUserId;
          })()}
        </div>
        <div>Test User Email: {testUser.email}</div>
        <button
          onClick={() => {
            navigate(`/safety?userId=${testUser.id}`);
          }}
        >
          Open Safety Center
        </button>
      </div>
    </div>
  );
};

export default DevTestProfiles;
