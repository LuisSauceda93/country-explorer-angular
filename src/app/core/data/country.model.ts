export interface Country {
  readonly code: string;
  readonly alpha2: string;
  readonly commonName: string;
  readonly englishName: string;
  readonly searchTerms: readonly string[];
  readonly flagEmoji: string;
  readonly region: string | null;
  readonly displayRegion: string | null;
  readonly subregion: string | null;
  readonly displaySubregion: string | null;
  readonly capitals: readonly string[];
  readonly population: number | null;
  readonly area: number | null;
  readonly languages: readonly string[];
  readonly languageCount: number | null;
}

export type CountryDataState =
  | { readonly status: 'idle' | 'loading' }
  | { readonly status: 'ready'; readonly countries: readonly Country[] }
  | { readonly status: 'error'; readonly message: string };

export type SimilarityTrait = 'region' | 'languageCount' | 'population' | 'area';

export interface SimilarityReason {
  readonly trait: SimilarityTrait;
  readonly label: string;
  readonly similarity: number;
  readonly contribution: number;
  readonly explanation: string;
}

export interface SimilarCountry {
  readonly country: Country;
  readonly score: number;
  readonly reasons: readonly SimilarityReason[];
}
