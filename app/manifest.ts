import type { MetadataRoute } from 'next';

// Утас, компьютерт апп болгож суулгах тохиргоо (PWA)
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'JapanStay - Японы зочид буудал',
    short_name: 'JapanStay',
    description: 'Японы зочид буудал хайх, захиалах апп',
    lang: 'mn',
    start_url: '/',
    display: 'standalone',
    background_color: '#f9fafb',
    theme_color: '#1e40af',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
