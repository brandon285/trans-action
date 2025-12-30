import ScreenContainer from "@/ui/ScreenContainer";
import PageHeader from "@/ui/PageHeader";
import { EduCard } from "@/components/EduCard";

export default function EducationCenterPage() {
  return (
    <ScreenContainer>
      <div style={{ maxWidth: 980, margin: '24px auto', padding: 12 }}>
        <PageHeader title="Education Center" subtitle="A design reference for safety, consent, and community resources." icon={<span>📚</span>} />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
          <EduCard icon={<span>🛡️</span>} title="Safety" description="Guides and tips to keep interactions safe and respectful." />
          <EduCard icon={<span>🤝</span>} title="Consent" description="Clear expectations for consent and communication." />
          <EduCard icon={<span>🌐</span>} title="Community Guidelines" description="Standards for participation and community norms." />
          <EduCard icon={<span>📚</span>} title="Resources" description="External resources and help lines." />
        </div>

        <div style={{ marginTop: 18, color: 'var(--text-muted)' }}>
          <small>This is a static design reference surface for v3; content will be expanded later.</small>
        </div>
      </div>
    </ScreenContainer>
  );
}
