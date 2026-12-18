import { isIP } from 'node:net';
import type { Config, Context } from '@netlify/functions';
import type { IpifyResponse } from '../../src/types';

function extractHostname(query: string): string {
  if (isIP(query)) return query;

  try {
    const url = new URL(query.includes('://') ? query : `http://${query}`);
    return url.hostname.replace(/^\[|\]$/g, '');
  } catch {
    return '';
  }
}

function isDomain(hostname: string): boolean {
  const labels = hostname.split('.');
  const tld = labels.at(-1);
  return hostname.length <= 253 && labels.length > 1 && !!tld && tld.length >= 2
    && !/^\d+$/.test(tld) && labels.every((label) => /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i.test(label));
}

export default async function ipGeolocation(request: Request, context: Context): Promise<Response> {
  const headers = { 'Cache-Control': 'no-store' };
  const query = new URL(request.url).searchParams.get('query')?.trim() ?? '';
  const hostname = query ? extractHostname(query) : context.ip;
  const lookup = isIP(hostname) ? 'ipAddress' : query && isDomain(hostname) ? 'domain' : null;

  if (!lookup) {
    return Response.json(
      { error: query ? 'Please enter a valid IP address or domain name (e.g., 8.8.8.8 or google.com).' : 'Unable to determine your IP address.' },
      { status: 400, headers },
    );
  }

  const apiKey = Netlify.env.get('IPIFY_API_KEY');
  if (!apiKey) {
    return Response.json({ error: 'IP lookup is not configured.' }, { status: 503, headers });
  }

  const url = new URL('https://geo.ipify.org/api/v2/country,city');
  url.searchParams.set('apiKey', apiKey);
  url.searchParams.set(lookup, hostname);

  try {
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('IPify lookup failed.');

    const { ip, location, isp } = await response.json() as IpifyResponse;
    return Response.json({ ip, location, isp }, { headers });
  } catch {
    return Response.json({ error: 'Unable to resolve IP or domain. Please try again.' }, { status: 502, headers });
  }
}

export const config: Config = { path: '/api/ip-geolocation', method: 'GET' };
