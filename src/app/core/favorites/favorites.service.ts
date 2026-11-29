import { inject, Service, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { Country } from '../data/country.model';

const STORAGE_KEY = 'country-explorer:favorites:v1';

@Service()
export class FavoritesService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly storedCodes = signal<readonly string[]>(this.readStoredCodes());

  readonly codes = this.storedCodes.asReadonly();

  isFavorite(code: string): boolean {
    return this.storedCodes().includes(code);
  }

  toggle(code: string): void {
    const next = this.isFavorite(code)
      ? this.storedCodes().filter((item) => item !== code)
      : [...this.storedCodes(), code];
    this.save(next);
  }

  remove(code: string): void {
    this.save(this.storedCodes().filter((item) => item !== code));
  }

  reconcile(countries: readonly Country[]): void {
    const validCodes = new Set(countries.map((country) => country.code));
    const valid = this.storedCodes().filter((code) => validCodes.has(code));
    if (valid.length !== this.storedCodes().length) this.save(valid);
  }

  private readStoredCodes(): readonly string[] {
    if (!this.isBrowser) return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return [...new Set(parsed.filter((code): code is string => typeof code === 'string' && /^[A-Z]{3}$/.test(code)))];
    } catch {
      return [];
    }
  }

  private save(codes: readonly string[]): void {
    const uniqueCodes = [...new Set(codes)];
    this.storedCodes.set(uniqueCodes);
    if (!this.isBrowser) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(uniqueCodes));
    } catch {
      // El navegador puede bloquear el almacenamiento; el estado actual sigue disponible en memoria.
    }
  }
}
