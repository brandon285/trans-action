import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "../contexts/AuthContext";
import { parseSupabaseError } from "@/lib/supabaseErrorUtils";

export const ProfileEditForm: React.FC = () => {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!user?.id) {
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase.from("profiles").select("name, bio, photo_url").eq("id", user.id).single();
        if (error) {
          // If profile is missing, treat as empty to allow creation via UI update (server should have created it on auth)
          setLoading(false);
          return;
        }
        if (mounted && data) {
          setName(data.name || "");
          setBio(data.bio || "");
        }
      } catch (e) {
        // On unexpected error, set a neutral state
        setLoading(false);
        return;
      }
      setLoading(false);
    }
    load();
    return () => { mounted = false; };
  }, [user?.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!user?.id) return;
    setSubmitting(true);
    try {
      const payload = { name: name.trim(), bio: bio.trim() };
      const { error } = await supabase.from("profiles").update(payload).eq('id', user.id);
      if (error) {
        setError(parseSupabaseError(error, "ProfileEditForm") || "Failed to update profile");
        setSubmitting(false);
        return;
      }
      setSuccess(true);
    } catch (e) {
      setError("Unexpected error");
    }
    setSubmitting(false);
  }

  if (loading) return <div>Loading profile...</div>;

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 480, padding: 12 }}>
      <h2>Edit Profile</h2>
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
        <div style={{ fontSize: 13, color: '#666' }}>Avatar upload is not implemented yet.</div>
        <input type="file" disabled />
      </div>
      {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}
      {success && <div style={{ color: 'green', marginBottom: 8 }}>Profile updated</div>}
      <button type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Save Profile'}</button>
    </form>
  );
};

export default ProfileEditForm;
