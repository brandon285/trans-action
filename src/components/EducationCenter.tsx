import React from "react";
import { modeConfig } from "../config/modeConfig";
import type { ModeKey } from "../config/modeConfig";
import { ErrorBoundary } from "../ui/ErrorBoundary";
import { EduCard } from "./EduCard";

interface EducationCenterProps {
  mode?: ModeKey;
}

export const EducationCenter: React.FC<EducationCenterProps> = ({ mode }) => {
  let safeMode: ModeKey = "vibe"; // Default
  if (mode && modeConfig[mode]) {
    safeMode = mode;
  } else if (mode) {
    console.warn("Invalid mode passed to EducationCenter:", mode, "defaulting to vibe");
  }

  const education = modeConfig[safeMode].education;
  const displayName = modeConfig[safeMode].displayName;
  const moduleContent: Record<string, string> = {
    [education.introModuleId]: `Welcome to ${displayName}! This is your introduction.`,
    ...Object.fromEntries(
      education.allowedModules.map((m) => [m, `Module: ${m} (stub content)`])
    ),
  };

  return (
    <ErrorBoundary fallback={<div>Education content failed to load. Please try again.</div>}>
      <div style={{ padding: 24 }}>
        <header style={{ marginBottom: 18 }}>
          <h2 style={{ margin: 0 }}>Education Center</h2>
          <div style={{ color: 'var(--text-muted)', marginTop: 6 }}>A design surface for safety, consent, and community guidance modules for {displayName}.</div>
        </header>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
          <div>
            <h3 style={{ marginTop: 0 }}>Intro</h3>
            <p style={{ color: 'var(--text-muted)' }}>{moduleContent[education.introModuleId]}</p>
          </div>

          <div>
            <h3 style={{ marginTop: 0 }}>Available Modules</h3>
            <ul style={{ paddingLeft: 18, color: 'var(--text-muted)' }}>
              {education.allowedModules.map((moduleId) => (
                <li key={moduleId} style={{ marginBottom: 8 }}>
                  <strong>{moduleId}</strong>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{moduleContent[moduleId]}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section style={{ marginTop: 18 }}>
          <h3>Sections</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
            <EduCard icon={<span>🛡️</span>} title="Safety" description="Guides and tips to keep interactions safe and respectful." />
            <EduCard icon={<span>🤝</span>} title="Consent" description="Clear expectations for consent and communication." />
            <EduCard icon={<span>🌐</span>} title="Community Guidelines" description="Standards for participation and community norms." />
            <EduCard icon={<span>📚</span>} title="Resources" description="External resources and help lines." />
          </div>
        </section>
      </div>
    </ErrorBoundary>
  );
};

export default EducationCenter;
