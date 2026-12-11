import { AfterViewInit, Component, ElementRef, OnDestroy, effect, input, output, signal, viewChild } from '@angular/core';
import type { CircleMarker, Map as LeafletMap } from 'leaflet';

export interface PickedLocation {
  latitude: number;
  longitude: number;
}

const TUNIS: [number, number] = [36.8065, 10.1815];

/** Carte où le commerçant place sa boutique : clic sur la carte ou position actuelle. */
@Component({
  selector: 'app-location-picker',
  template: `
    <div class="picker">
      <div class="picker__bar">
        <button type="button" class="button button--secondary button--sm" (click)="useCurrentPosition()">
          Utiliser ma position actuelle
        </button>
        <span class="picker__status" role="status">
          @if (message()) {
            {{ message() }}
          } @else if (value(); as point) {
            Position : {{ point.latitude.toFixed(5) }}, {{ point.longitude.toFixed(5) }}
          } @else {
            Cliquez sur la carte pour placer votre boutique.
          }
        </span>
      </div>
      <div #map class="picker__map" aria-label="Carte : cliquez pour placer la boutique"></div>
    </div>
  `,
  styles: `
    :host { display: block; }
    .picker { display: grid; gap: .6rem; }
    .picker__bar { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem; }
    .picker__status { color: var(--muted); font-size: .85rem; }
    .picker__map { height: 18rem; border: 1px solid var(--line); border-radius: var(--radius); cursor: crosshair; }
  `,
})
export class LocationPickerComponent implements AfterViewInit, OnDestroy {
  readonly value = input<PickedLocation | null>(null);
  readonly picked = output<PickedLocation>();
  protected readonly message = signal('');
  private readonly mapElement = viewChild.required<ElementRef<HTMLDivElement>>('map');
  private map?: LeafletMap;
  private marker?: CircleMarker;
  private leaflet?: typeof import('leaflet');
  private destroyed = false;

  constructor() {
    effect(() => this.showMarker(this.value()));
  }

  async ngAfterViewInit() {
    const leaflet = await import('leaflet/dist/leaflet-src.esm.js');
    if (this.destroyed) return;
    this.leaflet = leaflet;
    const start = this.value();
    this.map = leaflet
      .map(this.mapElement().nativeElement)
      .setView(start ? [start.latitude, start.longitude] : TUNIS, start ? 16 : 12);
    leaflet.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);
    this.map.on('click', (event) => this.pick(event.latlng.lat, event.latlng.lng));
    this.showMarker(start);
  }

  ngOnDestroy() {
    this.destroyed = true;
    this.map?.remove();
  }

  protected useCurrentPosition() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      this.message.set('Géolocalisation indisponible : cliquez sur la carte.');
      return;
    }
    this.message.set('Recherche de votre position…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        this.message.set('');
        this.pick(coords.latitude, coords.longitude);
        this.map?.setView([coords.latitude, coords.longitude], 17);
      },
      () => this.message.set('Position refusée ou introuvable : cliquez sur la carte.'),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  private pick(latitude: number, longitude: number) {
    const point = { latitude: round(latitude), longitude: round(longitude) };
    this.showMarker(point);
    this.picked.emit(point);
  }

  private showMarker(point: PickedLocation | null) {
    if (!this.leaflet || !this.map || !point) return;
    const position: [number, number] = [point.latitude, point.longitude];
    if (this.marker) {
      this.marker.setLatLng(position);
    } else {
      this.marker = this.leaflet
        .circleMarker(position, { radius: 10, color: '#4a2810', weight: 3, fillColor: '#1f5c3a', fillOpacity: .8 })
        .addTo(this.map);
    }
  }
}

/** 6 décimales ≈ 10 cm : largement assez pour une boutique. */
function round(value: number) {
  return Math.round(value * 1e6) / 1e6;
}
