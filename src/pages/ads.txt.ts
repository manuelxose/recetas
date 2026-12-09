import { ENV } from '../lib/site';

// ads.txt generado a partir de PUBLIC_ADSENSE_CLIENT (ca-pub-XXXX → pub-XXXX). f08c47fec0942fa0 es el ID TAG fijo de Google.
export const GET = () =>
  new Response(ENV.adsenseClient ? `google.com, ${ENV.adsenseClient.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n` : '', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
