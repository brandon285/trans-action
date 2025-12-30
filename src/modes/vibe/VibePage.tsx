import { useState, useEffect } from "react";
import { ModeHeader } from "../../components/ModeHeader";
import { CuffingProfileCard } from "../CuffingProfileCard";
import PageHeader from "@/ui/PageHeader";
import { ProfileActionMenu } from "../../components/ProfileActionMenu";
import { ActionButton } from "../../components/ui/ActionButton";
import { LoadingProfile } from "../../components/ui/LoadingProfile";
import { EmptyState } from "../../components/ui/EmptyState";
import { SafetyDefaultsBadge } from "../../components/safety";
import { useAuth } from "../../contexts/AuthContext";
import { isBlocked } from "../../utils/safetyActions";
import {
  VIBE_HEADER_SUBTITLE,
  VIBE_ACTION_LABELS,
  VIBE_REFLECT_PROMPT
} from "./vibeTone";

const mockProfiles = [
  {
    id: '1',
    name: 'Sky',
    pronouns: 'they/them',
    photo_url: '',
    cuffing_prompt: 'A song I have on repeat…',
    cuffing_response: '"Daydream" by Luna Waves.'
  },
  {
    id: '2',
    name: 'River',
    pronouns: 'she/her',
    photo_url: '',
    cuffing_prompt: 'A color I’m feeling…',
    cuffing_response: 'Electric blue.'
  },
  {
    id: '3',
    name: 'Ash',
    pronouns: 'he/him',
    photo_url: '',
    cuffing_prompt: 'A vibe I want to share…',
    cuffing_response: 'Open windows, new music, no plans.'
  }
];



export default function VibePage() {
  const [profileIdx, setProfileIdx] = useState(0);
  // No interaction tracking in Vibe mode (local-only, ephemeral)
  const [showReflect, setShowReflect] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [savedReflection, setSavedReflection] = useState<string | null>(null);

  const { user } = useAuth();
  const [profilesList, setProfilesList] = useState<typeof mockProfiles>(mockProfiles);
  const [discoveryLoading, setDiscoveryLoading] = useState<boolean>(false);
  const profile = profilesList[profileIdx] || null;


  useEffect(() => {
    let mounted = true;
    async function filterBlocked() {
      setDiscoveryLoading(true);
      if (!user?.id) {
        if (mounted) {
          setProfilesList(mockProfiles);
          setDiscoveryLoading(false);
        }
        return;
      }
      const filtered = [] as typeof mockProfiles;
      for (const p of mockProfiles) {
        if (!p.id || p.id.length !== 36) {
          filtered.push(p);
          continue;
        }
        try {
          const blocked = await isBlocked(user.id, p.id);
          if (!blocked) filtered.push(p);
        } catch {
          filtered.push(p);
        }
      }
      if (mounted) {
        setProfilesList(filtered);
        setProfileIdx((idx) => Math.min(idx, Math.max(0, filtered.length - 1)));
        setDiscoveryLoading(false);
      }
    }
    filterBlocked();
    return () => { mounted = false; };
  }, [user?.id]);

  function handleExplore() {
    if (!profile) return;
    setProfileIdx((idx) => Math.min(mockProfiles.length - 1, idx + 1));
  }


  function handlePass() {
    if (!profile) return;
    setProfileIdx((idx) => Math.min(mockProfiles.length - 1, idx + 1));
  }

  function handleReflect() {
    setShowReflect(true);
  }

  function handleReflectSave() {
    setSavedReflection(reflectionText);
    setShowReflect(false);
    setReflectionText('');
  }

  function handleReflectCancel() {
    setShowReflect(false);
    setReflectionText('');
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8e1e9' }}>
      <ModeHeader />
      <div style={{ maxWidth: 640, margin: '32px auto', padding: 0, position: 'relative' }}>
        <div style={{ padding: 32, background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px #0001' }}>
          <PageHeader title="Vibe" subtitle={VIBE_HEADER_SUBTITLE} icon={<span>🌐</span>} />
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
            <SafetyDefaultsBadge disclosure={false} link={undefined} />
          </div>
          <div style={{ minHeight: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fbeaf2', borderRadius: 8, marginBottom: 32, flexDirection: 'column', padding: 16 }}>
            {discoveryLoading ? (
              <LoadingProfile />
            ) : !profilesList || profilesList.length === 0 ? (
              <EmptyState
                title="No profiles available"
                description="Check back later for more content."
                variant="gentle"
              />
            ) : !profile ? (
              <LoadingProfile />
            ) : (
              <>
                <CuffingProfileCard profile={profile} />
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
                  <button onClick={() => setProfileIdx((i) => Math.max(0, i - 1))} disabled={profileIdx === 0} style={{ padding: '8px 12px', borderRadius: 8 }}>Previous</button>
                  <button onClick={() => setProfileIdx((i) => Math.min(profilesList.length - 1, i + 1))} disabled={profileIdx >= profilesList.length - 1} style={{ padding: '8px 12px', borderRadius: 8 }}>Next</button>
                </div>
                <ProfileActionMenu userId={profile.id} mode="vibe" />
              </>
            )}
          </div>

          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', margin: '18px 0 0 0' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <ActionButton
                variant="primary"
                size="md"
                onClick={handleExplore}
              >
                {VIBE_ACTION_LABELS.primary}
              </ActionButton>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <ActionButton
                variant="secondary"
                size="md"
                onClick={handlePass}
              >
                {VIBE_ACTION_LABELS.secondary}
              </ActionButton>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', margin: '18px 0 0 0' }}>
            <ActionButton
              variant="ghost"
              size="md"
              onClick={handleReflect}
            >
              {VIBE_ACTION_LABELS.reflect}
            </ActionButton>
          </div>

          {showReflect && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: 'rgba(248,225,233,0.98)',
              borderRadius: 12,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10,
            }}>
              <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px #0002', padding: 20, minWidth: 260, maxWidth: 320 }}>
                <div style={{ color: '#b8004c', fontWeight: 700, fontSize: 15, marginBottom: 10, opacity: 0.7 }}>Reflection</div>
                <div style={{ color: '#7a294a', fontSize: 13, marginBottom: 8, opacity: 0.6 }}>{VIBE_REFLECT_PROMPT}</div>

                <textarea
                  style={{
                    width: '100%',
                    minHeight: 60,
                    borderRadius: 8,
                    border: '1px solid #e6e6fa',
                    padding: 8,
                    fontSize: 13,
                    color: '#4b3b6b',
                    marginBottom: 12,
                    resize: 'vertical',
                    background: '#f8e1e9',
                  }}
                  value={reflectionText}
                  onChange={(e) => setReflectionText(e.target.value)}
                  placeholder="Write your reflection..."
                />

                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                  <ActionButton variant="secondary" size="sm" onClick={handleReflectCancel}>Cancel</ActionButton>
                  <ActionButton variant="primary" size="sm" onClick={handleReflectSave} disabled={!reflectionText.trim()}>Save</ActionButton>
                </div>
              </div>
            </div>
          )}

          <div style={{ marginTop: 24 }}>
            {(!savedReflection || savedReflection.trim() === '') ? (
              <EmptyState
                title="This space is here when you want it."
                description="Some people use this to notice patterns over time. Nothing is required here."
                actionLabel="Write a reflection"
                onAction={handleReflect}
                variant="gentle"
              />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
