import type { IpifyResponse } from './types';

export async function fetchIpGeolocation(query = ''): Promise<IpifyResponse> {
  const url = new URL('/api/ip-geolocation', window.location.origin);
  if (query) url.searchParams.set('query', query);

  const response = await fetch(url);
  const data = await response.json().catch(() => null);

  if (!response.ok || !data) {
    throw new Error(data?.error ?? 'Unable to resolve IP or domain. Please try again.');
  }

  return data as IpifyResponse;
}
