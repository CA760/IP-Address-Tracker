import type { IpifyResponse, QueryType } from './types';

const API_KEY = import.meta.env.VITE_IPIFY_API_KEY as string | undefined;
const API_BASE_URL = 'https://geo.ipify.org/api/v2/country,city';


export function extractHostname(rawInput: string): string {
  const trimmed = rawInput.trim();
  const withProtocol = trimmed.includes('://') ? trimmed : `http://${trimmed}`;

  try {
    const parsedUrl = new URL(withProtocol);
    return parsedUrl.hostname.replace('[', '').replace(']', '');
  } catch {
    return trimmed;
  }
}

function isValidIPv4(value: string): boolean {
  const parts = value.split('.');
  if (parts.length !== 4) return false;

  return parts.every((part) => {
    if (part.length === 0 || part.length > 3) return false;
    if (part.length > 1 && part.startsWith('0')) return false;

    for (let i = 0; i < part.length; i++) {
      const code = part.charCodeAt(i);
      if (code < 48 || code > 57) return false;
    }

    const num = Number(part);
    return num >= 0 && num <= 255;
  });
}

function isValidIPv6(value: string): boolean {
  if (!value.includes(':')) return false;

  const doubleColonParts = value.split('::');
  if (doubleColonParts.length > 2) return false;

  const groups = value.split(':');
  if (doubleColonParts.length === 1 && groups.length !== 8) return false;
  if (doubleColonParts.length === 2 && groups.length > 8) return false;

  return groups.every((group) => {
    if (group.length === 0) return true;
    if (group.length > 4) return false;

    for (let i = 0; i < group.length; i++) {
      const code = group.charCodeAt(i);
      const isDigit = code >= 48 && code <= 57;
      const isUpperHex = code >= 65 && code <= 70;
      const isLowerHex = code >= 97 && code <= 102;
      if (!isDigit && !isUpperHex && !isLowerHex) return false;
    }

    return true;
  });
}

function isValidDomain(value: string): boolean {
  if (!value.includes('.') || value.startsWith('.') || value.endsWith('.')) {
    return false;
  }

  const labels = value.split('.');
  const tld = labels[labels.length - 1];

  if (!tld || tld.length < 2 || !Number.isNaN(Number(tld))) {
    return false;
  }

  return labels.every((label) => {
    if (label.length === 0 || label.length > 63) return false;
    if (label.startsWith('-') || label.endsWith('-')) return false;

    for (let i = 0; i < label.length; i++) {
      const code = label.charCodeAt(i);
      const isDigit = code >= 48 && code <= 57;
      const isUpper = code >= 65 && code <= 90;
      const isLower = code >= 97 && code <= 122;
      const isHyphen = code === 45;
      if (!isDigit && !isUpper && !isLower && !isHyphen) return false;
    }

    return true;
  });
}

export function classifyQuery(query: string): QueryType {
  if (isValidIPv4(query) || isValidIPv6(query)) {
    return 'ip';
  }
  if (isValidDomain(query)) {
    return 'domain';
  }
  return 'invalid';
}

export async function fetchIpGeolocation(query = ''): Promise<IpifyResponse> {
  if (!API_KEY) {
    throw new Error('Missing VITE_IPIFY_API_KEY in your .env file.');
  }

  const url = new URL(API_BASE_URL);
  url.searchParams.set('apiKey', API_KEY);

  if (query) {
    const cleanQuery = extractHostname(query);
    const queryType = classifyQuery(cleanQuery);

    if (queryType === 'invalid') {
      throw new Error(
        'Please enter a valid IP address or domain name (e.g., 8.8.8.8 or google.com).'
      );
    }

    if (queryType === 'ip') {
      url.searchParams.set('ipAddress', cleanQuery);
    } else {
      url.searchParams.set('domain', cleanQuery);
    }
  }

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(`API error (${response.status}): Unable to resolve IP or domain.`);
  }

  return response.json() as Promise<IpifyResponse>;
}
