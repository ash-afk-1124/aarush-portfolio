import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: '#07090d' }}>
        <svg width="180" height="180" viewBox="0 0 32 32">
          <path d="M18.500 6h6.500L13.500 26H7Z" fill="#007bff" />
        </svg>
      </div>
    ),
    size,
  );
}
