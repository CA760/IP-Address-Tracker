export type QueryType = 'ip' | 'domain' | 'invalid';

export interface IpifyLocation {
  country: string;
  region: string;
  city: string;
  lat: number;
  lng: number;
  postalCode: string;
  timezone: string;
  geonameId: number;
}

export interface IpifyResponse {
  ip: string;
  location: IpifyLocation;
  isp: string;
}
