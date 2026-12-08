import { ImageResponse } from 'next/og';

export const alt = 'Billora — Smart Billing & Subscription Management SaaS';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #020617 0%, #0f172a 60%, #1e1b4b 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Brand Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '18px',
                background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '18px',
              }}
            >
              <svg width="38" height="38" viewBox="0 0 64 64" fill="none">
                <path
                  d="M19 16H34C39.5228 16 44 20.4772 44 26C44 29.176 42.5186 32.0056 40.2094 33.8376C43.699 35.6386 46 39.248 46 43.4C46 49.3646 41.1646 54.2 35.2 54.2H19C17.3431 54.2 16 52.8569 16 51.2V19C16 17.3431 17.3431 16 19 16Z"
                  fill="rgba(255,255,255,0.16)"
                  stroke="white"
                  strokeWidth="4.5"
                  strokeLinejoin="round"
                />
                <path d="M17.5 34H36.5" stroke="white" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="48.5" cy="16" r="4.5" fill="#A5F3FC" />
              </svg>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-0.02em' }}>
                  Billora
                </span>
                <span
                  style={{
                    marginLeft: '12px',
                    fontSize: '15px',
                    fontWeight: 700,
                    color: '#a5b4fc',
                    background: 'rgba(79, 70, 229, 0.25)',
                    border: '1px solid rgba(99, 102, 241, 0.45)',
                    padding: '4px 10px',
                    borderRadius: '8px',
                  }}
                >
                  SaaS
                </span>
              </div>
              <span style={{ fontSize: '18px', color: '#94a3b8', marginTop: '4px' }}>
                Smart Billing. Simple Business.
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 18px',
              borderRadius: '999px',
              background: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              color: '#34d399',
              fontSize: '16px',
              fontWeight: 600,
            }}
          >
            Production Billing Engine
          </div>
        </div>

        {/* Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '960px' }}>
          <div style={{ fontSize: '54px', fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.03em' }}>
            Enterprise Billing, Subscriptions &amp; Real-Time MRR Analytics
          </div>
          <div style={{ fontSize: '23px', color: '#cbd5e1', marginTop: '20px', lineHeight: 1.4 }}>
            Customer CRM, multi-tier pricing plans, automated renewal invoicing, vector PDF exports, and partial payment settlement.
          </div>
        </div>

        {/* Bottom Metric Strip */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              padding: '18px 24px',
              borderRadius: '16px',
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1px solid rgba(51, 65, 85, 0.8)',
              flexDirection: 'column',
              width: '250px',
            }}
          >
            <span style={{ fontSize: '13px', color: '#94a3b8', textTransform: 'uppercase' }}>MRR Engine</span>
            <span style={{ fontSize: '28px', fontWeight: 700, color: '#818cf8', marginTop: '6px' }}>
              Automated
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              padding: '18px 24px',
              borderRadius: '16px',
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1px solid rgba(51, 65, 85, 0.8)',
              flexDirection: 'column',
              width: '250px',
            }}
          >
            <span style={{ fontSize: '13px', color: '#94a3b8', textTransform: 'uppercase' }}>Dual PDF</span>
            <span style={{ fontSize: '28px', fontWeight: 700, color: '#34d399', marginTop: '6px' }}>
              jsPDF + pdf-lib
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              padding: '18px 24px',
              borderRadius: '16px',
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1px solid rgba(51, 65, 85, 0.8)',
              flexDirection: 'column',
              width: '250px',
            }}
          >
            <span style={{ fontSize: '13px', color: '#94a3b8', textTransform: 'uppercase' }}>Persistence</span>
            <span style={{ fontSize: '28px', fontWeight: 700, color: '#38bdf8', marginTop: '6px' }}>
              MongoDB Atlas
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              padding: '18px 24px',
              borderRadius: '16px',
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1px solid rgba(51, 65, 85, 0.8)',
              flexDirection: 'column',
              width: '250px',
            }}
          >
            <span style={{ fontSize: '13px', color: '#94a3b8', textTransform: 'uppercase' }}>Command UI</span>
            <span style={{ fontSize: '28px', fontWeight: 700, color: '#f472b6', marginTop: '6px' }}>
              Ctrl+K &amp; CSV
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
