import { PlayCircle } from 'lucide-react';

export default function VideoThumbnail() {
  const videoUrl = "https://drive.google.com/file/d/1fr58QRHzAVpkV1eE6YbNYbSyF-4Spsfg/view?usp=drive_link";

  return (
    <div 
      onClick={() => window.open(videoUrl, '_blank')}
      className="glass-panel animate-slide-up" 
      style={{ padding: '12px', display: 'flex', gap: '14px', alignItems: 'center', cursor: 'pointer', background: 'linear-gradient(135deg, rgba(234, 88, 12, 0.15), rgba(234, 179, 8, 0.05))', border: '1px solid rgba(234, 88, 12, 0.2)' }}
    >
      <div style={{ position: 'relative', width: '64px', height: '48px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, background: '#000', border: '1px solid var(--border-color)' }}>
        <img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=200" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} alt="Tutorial Video" />
        <PlayCircle size={22} color="var(--text-main)" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', opacity: 1 }} />
      </div>
      <div>
        <h4 style={{ margin: 0, fontSize: '14px', color: 'var(--text-main)' }}>Watch Tutorial Video</h4>
        <p style={{ margin: 0, fontSize: '11px', color: 'var(--primary)', marginTop: '2px', fontWeight: 600 }}>▶ Tap to learn how to post</p>
      </div>
    </div>
  );
}
