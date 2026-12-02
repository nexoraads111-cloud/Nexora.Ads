import { ImageResponse } from 'next/og';

export const alt = 'Nexora Studio — web studio';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: 'radial-gradient(circle at 78% 30%, #2a1556 0%, #050409 60%)',
          color: '#f4f0e8',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, fontWeight: 700 }}>
          <div style={{ width: 22, height: 22, borderRadius: 11, background: 'linear-gradient(135deg,#b68cff,#ff5fd0)' }} />
          NEXORA STUDIO
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 148, fontWeight: 700, lineHeight: 0.92, letterSpacing: -6 }}>
          <span>Websites</span>
          <span style={{ color: '#c9a6ff' }}>that sell.</span>
        </div>
        <div style={{ fontSize: 30, color: '#a9a3b8' }}>Web studio · design · development</div>
      </div>
    ),
    size,
  );
}
