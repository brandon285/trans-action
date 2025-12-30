import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import ScreenContainer from "@/ui/ScreenContainer";
import Modal from "@/ui/Modal";

interface ReportRow {
  id: string;
  reporting_user_id: string;
  reported_user_id: string;
  mode: string | null;
  category: string | null;
  description: string | null;
  created_at: string | null;
}

export default function ModerationPanel() {
  const { user } = useAuth();
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [profiles, setProfiles] = useState<Record<string, { id: string; name?: string | null }>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Detail modal state
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ReportRow | null>(null);
  const [detailedProfiles, setDetailedProfiles] = useState<Record<string, { id: string; name?: string | null; bio?: string | null; photo_url?: string | null }>>({});

  const isAdmin = (() => {
    if (!user) return false;
    const emailList = (import.meta.env.VITE_ADMIN_EMAILS || "").split(",").map((s: string) => s.trim().toLowerCase()).filter(Boolean);
    if (emailList.length && user.email && emailList.includes(user.email.toLowerCase())) return true;
    // supabase auth may store role in app_metadata or user_metadata
    // Check common places
    // @ts-ignore
    if (user?.app_metadata?.role === "admin") return true;
    // @ts-ignore
    const um = user?.user_metadata;
    if (um?.role === "admin") return true;
    if (Array.isArray(um?.roles) && um.roles.includes("admin")) return true;
    return false;
  })();

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    async function fetchReports() {
      setLoading(true);
      setError(null);
      try {
        const { data, error: supaErr } = await supabase
          .from("user_reports")
          .select("id,reporting_user_id,reported_user_id,mode,category,description,created_at")
          .order("created_at", { ascending: false })
          .limit(100);
        if (supaErr) throw supaErr;
        const rows = (data || []) as ReportRow[];
        if (cancelled) return;
        setReports(rows);
        // Fetch profiles for involved user ids
        const ids = Array.from(new Set(rows.flatMap(r => [r.reporting_user_id, r.reported_user_id].filter(Boolean) as string[])));
        if (ids.length > 0) {
          const { data: profilesData } = await supabase.from("profiles").select("id,name").in("id", ids);
          const map: Record<string, { id: string; name?: string | null }> = {};
          (profilesData || []).forEach((p: any) => { map[p.id] = { id: p.id, name: p.name }; });
          if (!cancelled) setProfiles(map);
        }
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error("[ModerationPanel] fetch error", e);
        if (!cancelled) setError("Failed to load moderation queue");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchReports();
    return () => { cancelled = true; };
  }, [isAdmin]);

  if (!user) return null;
  if (!isAdmin) return (
    <ScreenContainer>
      <div style={{ padding: 24 }}>
        <h2>Access Denied</h2>
        <div>You do not have permission to view this page.</div>
      </div>
    </ScreenContainer>
  );

  return (
    <ScreenContainer>
      <div style={{ padding: 16 }}>
        <h2>Moderation Queue</h2>
        <div style={{ marginBottom: 12, color: '#666' }}>Read-only list of recent user reports</div>
        {loading && <div>Loading...</div>}
        {error && <div style={{ color: 'red' }}>{error}</div>}
        {!loading && !error && (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid #eee' }}>
                  <th style={{ padding: '8px 6px' }}>Reporter</th>
                  <th style={{ padding: '8px 6px' }}>Reported</th>
                  <th style={{ padding: '8px 6px' }}>Category</th>
                  <th style={{ padding: '8px 6px' }}>Mode</th>
                  <th style={{ padding: '8px 6px' }}>Details</th>
                  <th style={{ padding: '8px 6px' }}>When</th>
                </tr>
              </thead>
              <tbody>
                        {reports.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid #fafafa', cursor: 'pointer' }} onClick={async () => {
                    setSelectedReport(r);
                    setDetailOpen(true);
                    // Fetch detailed profiles for this report if missing
                    const idsToFetch: string[] = [];
                    if (r.reporting_user_id && !detailedProfiles[r.reporting_user_id]) idsToFetch.push(r.reporting_user_id);
                    if (r.reported_user_id && !detailedProfiles[r.reported_user_id]) idsToFetch.push(r.reported_user_id);
                    if (idsToFetch.length > 0) {
                      try {
                        const { data: profs } = await supabase.from("profiles").select("id,name,bio,photo_url").in("id", idsToFetch);
                        const map = { ...detailedProfiles };
                        (profs || []).forEach((p: any) => { map[p.id] = { id: p.id, name: p.name, bio: p.bio, photo_url: p.photo_url }; });
                        setDetailedProfiles(map);
                      } catch (e) {
                        // eslint-disable-next-line no-console
                        console.error('[ModerationPanel] profile fetch error', e);
                      }
                    }
                  }}>
                    <td style={{ padding: '10px 6px' }}>{profiles[r.reporting_user_id]?.name || (r.reporting_user_id ? `${r.reporting_user_id.slice(0,4)}…${r.reporting_user_id.slice(-4)}` : 'Unknown')}</td>
                    <td style={{ padding: '10px 6px' }}>{profiles[r.reported_user_id]?.name || (r.reported_user_id ? `${r.reported_user_id.slice(0,4)}…${r.reported_user_id.slice(-4)}` : 'Unknown')}</td>
                    <td style={{ padding: '10px 6px' }}>{r.category || '—'}</td>
                    <td style={{ padding: '10px 6px' }}>{r.mode || '—'}</td>
                    <td style={{ padding: '10px 6px' }}>{r.description || '—'}</td>
                    <td style={{ padding: '10px 6px' }}>{r.created_at ? new Date(r.created_at).toLocaleString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={detailOpen} onClose={() => { setDetailOpen(false); setSelectedReport(null); }}>
        <div style={{ padding: 12, minWidth: 420, maxWidth: 720 }}>
          <h3>Report details</h3>
          {!selectedReport && <div>No report selected.</div>}
          {selectedReport && (
            <div>
              <div style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, color: '#666' }}>Reporter</div>
                  <div style={{ fontWeight: 700 }}>
                    {detailedProfiles[selectedReport.reporting_user_id]?.name || profiles[selectedReport.reporting_user_id]?.name || (selectedReport.reporting_user_id ? `${selectedReport.reporting_user_id.slice(0,4)}…${selectedReport.reporting_user_id.slice(-4)}` : 'Unknown')}
                  </div>
                  {detailedProfiles[selectedReport.reporting_user_id]?.bio && (
                    <div style={{ marginTop: 6, fontSize: 13 }}>{detailedProfiles[selectedReport.reporting_user_id]?.bio}</div>
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, color: '#666' }}>Reported</div>
                  <div style={{ fontWeight: 700 }}>
                    {detailedProfiles[selectedReport.reported_user_id]?.name || profiles[selectedReport.reported_user_id]?.name || (selectedReport.reported_user_id ? `${selectedReport.reported_user_id.slice(0,4)}…${selectedReport.reported_user_id.slice(-4)}` : 'Unknown')}
                  </div>
                  {detailedProfiles[selectedReport.reported_user_id]?.bio && (
                    <div style={{ marginTop: 6, fontSize: 13 }}>{detailedProfiles[selectedReport.reported_user_id]?.bio}</div>
                  )}
                </div>
              </div>
              <div style={{ marginBottom: 8 }}><strong>Category:</strong> {selectedReport.category || '—'}</div>
              <div style={{ marginBottom: 8 }}><strong>Mode:</strong> {selectedReport.mode || '—'}</div>
              <div style={{ marginBottom: 8 }}><strong>When:</strong> {selectedReport.created_at ? new Date(selectedReport.created_at).toLocaleString() : '—'}</div>
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 13, color: '#666', marginBottom: 6 }}><strong>Details</strong></div>
                <div style={{ whiteSpace: 'pre-wrap', background: '#fafafa', padding: 12, borderRadius: 8 }}>{selectedReport.description || '—'}</div>
              </div>
            </div>
          )}
          <div style={{ marginTop: 12, textAlign: 'right' }}>
            <button onClick={() => { setDetailOpen(false); setSelectedReport(null); }}>Close</button>
          </div>
        </div>
      </Modal>
    </ScreenContainer>
  );
}