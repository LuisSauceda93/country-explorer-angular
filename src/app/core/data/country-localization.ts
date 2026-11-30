const countryDisplayNames = new Intl.DisplayNames(['es'], { type: 'region' });
const languageDisplayNames = new Intl.DisplayNames(['es'], { type: 'language' });

const regions: Readonly<Record<string, string>> = {
  africa: 'África',
  antarctic: 'Antártida',
  antarctica: 'Antártida',
  americas: 'América',
  asia: 'Asia',
  europe: 'Europa',
  oceania: 'Oceanía',
};

const subregions: Readonly<Record<string, string>> = {
  'australia and new zealand': 'Australia y Nueva Zelanda',
  caribbean: 'Caribe',
  'central america': 'América Central',
  'central asia': 'Asia Central',
  'eastern africa': 'África Oriental',
  'eastern asia': 'Asia Oriental',
  'eastern europe': 'Europa Oriental',
  'melanesia': 'Melanesia',
  'micronesia': 'Micronesia',
  'middle africa': 'África Central',
  'northern africa': 'África del Norte',
  'northern america': 'América del Norte',
  'northern europe': 'Europa del Norte',
  'polynesia': 'Polinesia',
  'south america': 'América del Sur',
  'south-eastern asia': 'Sudeste Asiático',
  'southern africa': 'África Austral',
  'southern asia': 'Asia del Sur',
  'southern europe': 'Europa del Sur',
  'western africa': 'África Occidental',
  'western asia': 'Asia Occidental',
  'western europe': 'Europa Occidental',
  'north america': 'América del Norte',
};

const capitals: Readonly<Record<string, string>> = {
  'abu dhabi': 'Abu Dabi',
  'addis ababa': 'Adís Abeba',
  'algiers': 'Argel',
  'ankara': 'Ankara',
  'baghdad': 'Bagdad',
  'bangkok': 'Bangkok',
  'beirut': 'Beirut',
  'belgrade': 'Belgrado',
  'berlin': 'Berlín',
  'bern': 'Berna',
  'beijing': 'Pekín',
  'bogota': 'Bogotá',
  'brussels': 'Bruselas',
  'bucharest': 'Bucarest',
  'budapest': 'Budapest',
  'buenos aires': 'Buenos Aires',
  'cairo': 'El Cairo',
  'copenhagen': 'Copenhague',
  'dhaka': 'Daca',
  'dublin': 'Dublín',
  'havana': 'La Habana',
  'helsinki': 'Helsinki',
  'istanbul': 'Estambul',
  'jerusalem': 'Jerusalén',
  'kathmandu': 'Katmandú',
  'kinshasa': 'Kinsasa',
  'kyiv': 'Kiev',
  'lisbon': 'Lisboa',
  'london': 'Londres',
  'manila': 'Manila',
  'madrid': 'Madrid',
  'mexico city': 'Ciudad de México',
  'moscow': 'Moscú',
  'new delhi': 'Nueva Delhi',
  'nicosia': 'Nicosia',
  'oslo': 'Oslo',
  'paris': 'París',
  'pristina': 'Pristina',
  'prague': 'Praga',
  'rabat': 'Rabat',
  'riyadh': 'Riad',
  'rome': 'Roma',
  'sarajevo': 'Sarajevo',
  'seoul': 'Seúl',
  'sofia': 'Sofía',
  'stockholm': 'Estocolmo',
  'tehran': 'Teherán',
  'tunis': 'Túnez',
  'the valley': 'El Valle',
  'tokyo': 'Tokio',
  'ulaanbaatar': 'Ulán Bator',
  'vienna': 'Viena',
  'warsaw': 'Varsovia',
  'washington, d.c.': 'Washington D. C.',
  'yangon': 'Rangún',
};

const languages: Readonly<Record<string, string>> = {
  arabic: 'árabe',
  chinese: 'chino',
  english: 'inglés',
  french: 'francés',
  german: 'alemán',
  italian: 'italiano',
  japanese: 'japonés',
  portuguese: 'portugués',
  russian: 'ruso',
  spanish: 'español',
};

const languageCodes: Readonly<Record<string, string>> = {
  gv: 'manés',
};

export function spanishCountryName(alpha2: string, translatedName: string | null, fallback: string): string {
  if (translatedName) return translatedName;
  return countryDisplayNames.of(alpha2) ?? fallback;
}

export function spanishRegion(region: string | null): string | null {
  if (!region) return null;
  return regions[normalize(region)] ?? region;
}

export function spanishSubregion(subregion: string | null): string | null {
  if (!subregion) return null;
  return subregions[normalize(subregion)] ?? subregion;
}

export function spanishCapital(capital: string): string {
  return capitals[normalize(capital)] ?? capital;
}

export function spanishLanguage(code: string | null, label: string): string {
  if (code && /^[a-z]{2,3}$/i.test(code)) {
    try {
      const translated = languageDisplayNames.of(code.toLowerCase());
      if (translated && normalize(translated) !== normalize(code)) return translated;
    } catch {
      // El proveedor puede enviar códigos que no reconoce Intl.DisplayNames.
    }
  }
  return languageCodes[code?.toLowerCase() ?? ''] ?? languages[normalize(label)] ?? label;
}

function normalize(value: string): string {
  return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
}
