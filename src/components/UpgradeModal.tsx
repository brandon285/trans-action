import Modal from "@/ui/Modal";

export default function UpgradeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose}>
      <div style={{ padding: 12, maxWidth: 520 }}>
        <h3>Upgrade to Premium</h3>
        <p style={{ color: '#666' }}>
          Premium unlocks priority features such as enhanced discovery and exclusive content.
          This is a UI-only placeholder — billing is not implemented in this prototype.
        </p>
        <div style={{ marginTop: 12 }}>
          <button onClick={onClose} style={{ marginRight: 8 }}>Close</button>
          <button disabled style={{ background: '#ffb74d', color: '#222', fontWeight: 700 }}>Upgrade (disabled)</button>
        </div>
      </div>
    </Modal>
  );
}