import './style.css';
import { fetchIpGeolocation } from './api';
import { LocationMap } from './map';
import type { IpifyResponse } from './types';

const searchForm = document.getElementById('search-form') as HTMLFormElement;
const searchInput = document.getElementById('search-input') as HTMLInputElement;
const errorMessage = document.getElementById('error-message') as HTMLParagraphElement;

const ipDisplay = document.getElementById('ip-display') as HTMLParagraphElement;
const locationDisplay = document.getElementById('location-display') as HTMLParagraphElement;
const timezoneDisplay = document.getElementById('timezone-display') as HTMLParagraphElement;
const ispDisplay = document.getElementById('isp-display') as HTMLParagraphElement;

const locationMap = new LocationMap('map');

function renderIpDetails(data: IpifyResponse): void {
  const { ip, location, isp } = data;

  ipDisplay.textContent = ip || 'N/A';

  const regionPart = location.region ? `, ${location.region}` : '';
  const postalPart = location.postalCode ? ` ${location.postalCode}` : '';
  locationDisplay.textContent = `${location.city}${regionPart}${postalPart}`;

  timezoneDisplay.textContent = location.timezone ? `UTC ${location.timezone}` : 'N/A';
  ispDisplay.textContent = isp || 'Unknown ISP';

  locationMap.updateLocation(location.lat, location.lng);
}

async function handleSearch(query = ''): Promise<void> {
  errorMessage.textContent = '';

  try {
    const data = await fetchIpGeolocation(query);
    renderIpDetails(data);
  } catch (err) {
    errorMessage.textContent =
      err instanceof Error ? err.message : 'An unexpected error occurred while fetching IP data.';
  }
}

searchForm.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  handleSearch(searchInput.value.trim());
});

// Load the user's own IP address on initial page load
handleSearch();
