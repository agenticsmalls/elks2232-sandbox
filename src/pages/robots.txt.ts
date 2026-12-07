import type { APIRoute } from 'astro';
import { lodgeConfig } from '../config/lodge';

export const GET: APIRoute = () => {
  const body = `User-agent: *
Allow: /
Disallow: /members/

Sitemap: ${lodgeConfig.url}/sitemap-index.xml
`;
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
