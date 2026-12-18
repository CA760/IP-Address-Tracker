import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import locationIconUrl from './images/icon-location.svg';

const customLocationIcon = L.icon({
  iconUrl: locationIconUrl,
  iconSize: L.point(46, 56),
  iconAnchor: L.point(23, 56),
});


export class LocationMap {
  private map: L.Map;
  private marker: L.Marker | null = null;

  constructor(containerId: string) {
    this.map = L.map(containerId, {
      zoomControl: false,
    }).setView([37.3861, -122.0839], 13);

    L.control.zoom({ position: 'bottomleft' }).addTo(this.map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>',
    }).addTo(this.map);
  }

  public updateLocation(lat: number, lng: number): void {
    const pinCoords: L.LatLngExpression = [lat, lng];

    // Shift camera slightly upward on mobile so the overlapping card doesn't hide the pin
    const isMobile = window.innerWidth < 900;
    const viewCoords: L.LatLngExpression = isMobile ? [lat + 0.004, lng] : pinCoords;

    this.map.setView(viewCoords, 14);

    if (this.marker) {
      this.marker.setLatLng(pinCoords);
    } else {
      this.marker = L.marker(pinCoords, { icon: customLocationIcon }).addTo(this.map);
    }
  }
}
