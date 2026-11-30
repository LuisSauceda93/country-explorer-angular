import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { catchError, map, Observable, of, shareReplay, tap, throwError } from 'rxjs';
import { Country, CountryDataState } from './country.model';
import { spanishCapital, spanishCountryName, spanishLanguage, spanishRegion, spanishSubregion } from './country-localization';

const COUNTRIES_URL =
  'https://countries.dev/countries?fields=name,translations,alpha2Code,alpha3Code,flag,region,subregion,capital,population,area,languages';

@Service()
export class CountryDataService {
  private readonly http = inject(HttpClient);
  private readonly state = signal<CountryDataState>({ status: 'idle' });
  private request: Observable<readonly Country[]> | null = null;

  readonly dataState = this.state.asReadonly();
  readonly countries = computed(() => {
    const currentState = this.state();
    return currentState.status === 'ready' ? currentState.countries : [];
  });
  readonly errorMessage = computed(() => {
    const currentState = this.state();
    return currentState.status === 'error' ? currentState.message : '';
  });

  load(): Observable<readonly Country[]> {
    const current = this.state();
    if (current.status === 'ready') return of(current.countries);
    if (this.request) return this.request;

    this.state.set({ status: 'loading' });
    this.request = this.http.get<unknown>(COUNTRIES_URL).pipe(
      map(normalizeCountryList),
      tap((countries) => this.state.set({ status: 'ready', countries })),
      catchError((error: unknown) => {
        this.request = null;
        this.state.set({ status: 'error', message: describeError(error) });
        return throwError(() => error);
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    return this.request;
  }

  search(term: string): readonly Country[] {
    const normalizedTerm = normalizeSearch(term);
    const countries = this.countries();
    if (!normalizedTerm) return countries;

    return countries.filter((country) =>
      country.searchTerms.some((term) => normalizeSearch(term).includes(normalizedTerm)),
    );
  }

  findByCode(code: string | null): Country | null {
    if (!code) return null;
    return this.countries().find((country) => country.code.toLowerCase() === code.toLowerCase()) ?? null;
  }
}

function normalizeCountryList(value: unknown): readonly Country[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error('La fuente de países devolvió una lista vacía o inválida.');
  }

  const countries = value.flatMap((record) => {
    const country = normalizeCountry(record);
    return country ? [country] : [];
  });

  if (countries.length === 0) throw new Error('No se encontraron países válidos en la respuesta.');
  return countries.sort(
    (a, b) =>
      a.commonName.localeCompare(b.commonName, 'es', { sensitivity: 'base' }) ||
      a.code.localeCompare(b.code),
  );
}

function normalizeCountry(value: unknown): Country | null {
  if (!isRecord(value)) return null;
  const code = readString(value['alpha3Code'])?.toUpperCase();
  const alpha2 = readString(value['alpha2Code'])?.toUpperCase();
  const englishName = readString(value['name']);
  if (!code || !/^[A-Z]{3}$/.test(code) || !alpha2 || !/^[A-Z]{2}$/.test(alpha2) || !englishName) {
    return null;
  }

  const translations = isRecord(value['translations']) ? value['translations'] : null;
  const spanishTranslation = translations
    ? readTranslation(translations['spa']) ?? readTranslation(translations['es'])
    : null;
  const commonName = spanishCountryName(alpha2, spanishTranslation, englishName);
  const languageRecords = Array.isArray(value['languages']) ? value['languages'] : [];
  const languageEntries = languageRecords.flatMap((item) => {
    if (!isRecord(item)) return [];
    const identity = readString(item['iso639_1']) ?? readString(item['iso639_2']) ?? readString(item['name']);
    const label = readString(item['name']);
    return identity && label
      ? [{ identity: identity.toLowerCase(), label: spanishLanguage(identity, label) }]
      : [];
  });
  const uniqueLanguages = [...new Map(languageEntries.map((item) => [item.identity, item.label])).values()];
  const capitalsValue = value['capital'];
  const capitals = Array.isArray(capitalsValue)
    ? capitalsValue.flatMap((item) => (typeof item === 'string' && item.trim() ? [item.trim()] : []))
    : typeof capitalsValue === 'string' && capitalsValue.trim()
      ? [capitalsValue.trim()]
      : [];
  const region = readString(value['region']);
  const subregion = readString(value['subregion']);
  const displayRegion = spanishRegion(region);
  const displaySubregion = spanishSubregion(subregion);
  const population = readPositiveNumber(value['population']);
  const area = readPositiveNumber(value['area']);

  return {
    code,
    alpha2,
    commonName,
    englishName,
    searchTerms: [...new Set([
      commonName,
      englishName,
      region ?? '',
      displayRegion ?? '',
      subregion ?? '',
      displaySubregion ?? '',
      ...capitals,
      ...capitals.map(spanishCapital),
    ])].filter(Boolean),
    flagEmoji: readString(value['flag']) ?? toFlagEmoji(alpha2),
    region,
    displayRegion,
    subregion,
    displaySubregion,
    capitals: capitals.map(spanishCapital),
    population,
    area,
    languages: uniqueLanguages,
    languageCount: uniqueLanguages.length ? uniqueLanguages.length : null,
  };
}

function readTranslation(value: unknown): string | null {
  if (!isRecord(value)) return null;
  return readString(value['common']) ?? readString(value['official']);
}

function readPositiveNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}

function readString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeSearch(value: string): string {
  return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
}

function toFlagEmoji(alpha2: string): string {
  return [...alpha2].map((letter) => String.fromCodePoint(127397 + letter.charCodeAt(0))).join('');
}

function describeError(error: unknown): string {
  const status = isRecord(error) && typeof error['status'] === 'number' ? error['status'] : null;
  if (status === 429) return 'La fuente recibió demasiadas solicitudes. Espera un momento y reintenta.';
  return 'No fue posible cargar los países. Revisa tu conexión e inténtalo de nuevo.';
}
