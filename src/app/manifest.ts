import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Safe Nest Housing & Support',
    short_name: 'Safe Nest',
    description: 'Supported accommodation: safe, welcoming homes with practical, person-led support.',
    start_url: '/',
    display: 'browser',
    background_color: '#faf7f2',
    theme_color: '#0f1b2d',
    icons: [
      { src: '/icon.png', sizes: '512x512', type: 'image/png' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' }
    ]
  };
}
