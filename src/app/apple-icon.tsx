import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};

export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
          borderRadius: '40px',
        }}
      >
        <svg width="112" height="112" viewBox="0 0 64 64" fill="none">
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
    ),
    { ...size }
  );
}
