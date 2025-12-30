import React from "react";
import { useNavigate } from "react-router-dom";

interface ProfileActionMenuProps {
  userId: string;
  mode: "cuffing" | "vibe" | "thirst";
  onClose?: () => void;
}

export const ProfileActionMenu: React.FC<ProfileActionMenuProps> = ({ userId, mode, onClose }) => {
  const navigate = useNavigate();

  if (!userId || userId.length !== 36) {
    return null;
  }

  // Placeholder for future actions
  const handleSafety = () => {
    navigate(`/safety?userId=${userId}`);
    if (onClose) onClose();
  };

  const handleEducation = () => {
    navigate(`/education?mode=${mode}`);
    if (onClose) onClose();
  };

  // Placeholders for block/report actions
  // const handleBlock = () => {};
  // const handleReport = () => {};

  const getEducationLabel = () => {
    switch (mode) {
      case "cuffing":
        return "Dating Safety & Consent";
      case "vibe":
        return "Community Guidelines";
      case "thirst":
        return "Hookups Safety & Health";
      default:
        return "Education Center";
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "row", gap: 8, marginTop: 16 }}>
      <button
        style={{ background: '#ffe066', color: '#222', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer' }}
        title="Open Safety Center"
        onClick={handleSafety}
      >
        Safety Center
      </button>
      <button
        style={{ background: '#e0f7fa', color: '#00796b', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer' }}
        title="Open Education Center"
        onClick={handleEducation}
      >
        {getEducationLabel()}
      </button>
      {/*
      <button onClick={handleBlock}>Block</button>
      <button onClick={handleReport}>Report</button>
      */}
    </div>
  );
};
