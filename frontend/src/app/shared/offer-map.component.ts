import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild } from '@angular/core';
import type { LayerGroup, Map as LeafletMap } from 'leaflet';
import type { Offer } from '../core/models';

@Component({
  selector: 'app-offer-map',
  template: `
    <section class="map-panel" aria-label="Carte des offres">
      <p class="map-note">Les emplacements affichés sont approximatifs.</p>
      <div #map class="map" aria-label="Carte OpenStreetMap avec emplacements approximatifs"></div>
      @if (!hasLocations) {
        <p class="map-empty" role="status">Aucune offre de cette page n’a encore de position cartographique.</p>
      }
    </section>
  `,
  styles: `
    :host { display: block; margin-bottom: 1.5rem; }
    .map-panel { position: relative; overflow: hidden; border: 1.5px solid var(--cocoa); border-radius: var(--radius); background: var(--surface-2); }
    .map { width: 100%; height: 22rem; }
    .map-note { position: absolute; z-index: 500; top: .75rem; right: .75rem; margin: 0; padding: .5rem .7rem; border-radius: .5rem; background: white; color: var(--ink-soft); font-size: .78rem; box-shadow: 0 .2rem .8rem rgb(35 60 41 / 12%); }
    .map-empty { position: absolute; z-index: 500; top: .75rem; left: .75rem; margin: 0; padding: .5rem .7rem; border-radius: .5rem; background: white; color: var(--ink-soft); font-size: .82rem; box-shadow: 0 .2rem .8rem rgb(35 60 41 / 12%); }
  `,
})
export class OfferMapComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input({ required: true }) offers: Offer[] = [];
  @ViewChild('map', { static: true }) private mapElement!: ElementRef<HTMLDivElement>;

  protected hasLocations = false;
  private map?: LeafletMap;
  private markers?: LayerGroup;
  private leaflet?: typeof import('leaflet');
  private destroyed = false;

  async ngAfterViewInit() {
    const leaflet = await import('leaflet/dist/leaflet-src.esm.js');
    if (this.destroyed) {
      return;
    }

    this.leaflet = leaflet;
    const map = leaflet.map(this.mapElement.nativeElement, { scrollWheelZoom: false }).setView(
      [36.8065, 10.1815],
      10,
    );
    this.map = map;
    this.markers = leaflet.layerGroup().addTo(map);
    leaflet.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
    this.updateMarkers();
  }

  ngOnChanges() {
    this.updateMarkers();
  }

  ngOnDestroy() {
    this.destroyed = true;
    this.map?.remove();
  }

  private updateMarkers() {
    const leaflet = this.leaflet;
    const map = this.map;
    const markers = this.markers;
    if (!leaflet || !map || !markers) {
      return;
    }

    markers.clearLayers();
    const locatedOffers = this.offers.filter(
      (offer): offer is Offer & { latitude: number; longitude: number } =>
        typeof offer.latitude === 'number' &&
        Number.isFinite(offer.latitude) &&
        typeof offer.longitude === 'number' &&
        Number.isFinite(offer.longitude),
    );
    this.hasLocations = locatedOffers.length > 0;
    const bounds = leaflet.latLngBounds([]);
    const groupedOffers = new Map<string, { position: [number, number]; offers: Offer[] }>();

    for (const offer of locatedOffers) {
      const position: [number, number] = [offer.latitude, offer.longitude];
      bounds.extend(position);
      const key = `${position[0]},${position[1]}`;
      const group = groupedOffers.get(key) ?? { position, offers: [] };
      group.offers.push(offer);
      groupedOffers.set(key, group);
    }

    for (const group of groupedOffers.values()) {
      const popup = document.createElement('ul');
      for (const offer of group.offers) {
        const item = document.createElement('li');
        const title = document.createElement('strong');
        const shop = document.createElement('small');
        title.textContent = offer.title;
        shop.textContent = `${offer.shopName}${offer.city ? ` · ${offer.city}` : ''}`;
        item.append(title, document.createElement('br'), shop);
        popup.append(item);
      }
      leaflet.marker(group.position).bindPopup(popup).addTo(markers);
    }

    if (this.hasLocations) {
      map.fitBounds(bounds, { padding: [24, 24], maxZoom: 13 });
    } else {
      map.setView([36.8065, 10.1815], 10);
    }
  }
}
