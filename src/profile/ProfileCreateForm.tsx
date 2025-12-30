import React, { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "../contexts/AuthContext";
import { ensureProfile } from "@/lib/profileBootstrap";
import { parseSupabaseError } from "@/lib/supabaseErrorUtils";

export const ProfileCreateForm: React.FC<{ onCreated?: () => void }> = ({ onCreated }) => {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!user?.id) {
      setError("Not authenticated");
      return;
    }
    if (!name.trim()) {
      setError("Display name is required");
      return;
    }
    setSubmitting(true);
    try {
      // Ensure a minimal profile exists
      const ensure = await ensureProfile();
      if (!ensure.ok) {
        setError(ensure.error || "Failed to ensure profile");
        setSubmitting(false);
        return;
      }
      // Update full profile fields (profile should already exist from auth bootstrap)
      const payload = { name: name.trim(), bio: bio.trim(), photo_url: null };
      const { error: supaError } = await supabase.from("profiles").update(payload).eq('id', user.id);
      if (supaError) {
        setError(parseSupabaseError(supaError, "ProfileCreateForm") || "Failed to create profile");
        setSubmitting(false);
        return;
      }
      setSuccess(true);
      onCreated?.();
    } catch (e) {
      setError("Unexpected error");
    }
    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 480, padding: 12 }}>
      <h2>Create Profile</h2>
      <div style={{ marginBottom: 8 }}>
        <label>Display name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} style={{ width: "100%" }} />
      </div>
      <div style={{ marginBottom: 8 }}>
        <label>Bio</label>
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4} style={{ width: "100%" }} />
      </div>
      <div style={{ marginBottom: 8 }}>
        <label>Avatar</label>
        <div style={{ fontSize: 13, color: '#666' }}>Avatar upload is a stub for now.</div>
        <input type="file" disabled />
      </div>
      {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}
      {success && <div style={{ color: 'green', marginBottom: 8 }}>Profile created</div>}
      <button type="submit" disabled={submitting}>{submitting ? 'Creating...' : 'Create Profile'}</button>
    </form>
  );
};

export default ProfileCreateForm;
