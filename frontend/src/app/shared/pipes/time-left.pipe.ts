import { Pipe, PipeTransform } from '@angular/core';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * Affiche le temps restant avant l'expiration d'une offre, en français.
 * Usage : {{ offer.expiresAt | timeLeft }} → « Encore 3 h »
 * Le second argument (date de référence) sert surtout aux tests.
 */
@Pipe({ name: 'timeLeft' })
export class TimeLeftPipe implements PipeTransform {
  transform(value: string | Date | null | undefined, now: Date = new Date()): string {
    if (!value) return '';
    const end = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(end.getTime())) return '';

    const remaining = end.getTime() - now.getTime();
    if (remaining <= 0) return 'Terminée';
    if (remaining < HOUR) return `Encore ${Math.max(1, Math.floor(remaining / MINUTE))} min`;
    if (remaining < DAY) return `Encore ${Math.floor(remaining / HOUR)} h`;

    const days = Math.floor(remaining / DAY);
    return days === 1 ? 'Encore 1 jour' : `Encore ${days} jours`;
  }
}
