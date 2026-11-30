import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CountryDataService } from '../../../core/data/country-data.service';
import { CountrySimilarityService } from '../../../core/similarity/country-similarity.service';
import { FavoritesService } from '../../../core/favorites/favorites.service';
import { SimilarCountriesComponent } from '../components/similar-countries.component';

@Component({
  imports: [RouterLink, SimilarCountriesComponent],
  selector: 'app-country-detail-page',
  styleUrl: './country-detail-page.component.scss',
  templateUrl: './country-detail-page.component.html',
})
export class CountryDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly data = inject(CountryDataService);
  private readonly similarity = inject(CountrySimilarityService);
  private readonly favorites = inject(FavoritesService);

  readonly state = this.data.dataState;
  readonly dataErrorMessage = this.data.errorMessage;
  readonly code = signal(this.route.snapshot.paramMap.get('cca3'));
  readonly query = signal(this.route.snapshot.queryParamMap.get('q') ?? '');
  readonly page = signal(readPage(this.route.snapshot.queryParamMap.get('p')));
  readonly region = signal(readRegion(this.route.snapshot.queryParamMap.get('region')));
  readonly returnTo = signal<'countries' | 'favorites'>(
    this.route.snapshot.queryParamMap.get('returnTo') === 'favorites' ? 'favorites' : 'countries',
  );
  readonly returnPath = computed(() => this.returnTo() === 'favorites' ? '/favorites' : '/countries');
  readonly returnLabel = computed(() => this.returnTo() === 'favorites' ? 'Volver a favoritos' : 'Volver al directorio');
  readonly returnQueryParams = computed(() => ({
    q: this.query().trim() || null,
    p: this.page() > 1 ? this.page() : null,
    region: this.region() === 'Todos' ? null : this.region(),
  }));
  readonly country = computed(() => this.data.findByCode(this.code()));
  readonly similar = computed(() => {
    const selected = this.country();
    return selected ? this.similarity.findSimilar(selected, this.data.countries()) : [];
  });
  readonly isFavorite = computed(() => {
    const selected = this.country();
    return selected ? this.favorites.codes().includes(selected.code) : false;
  });

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.code.set(params.get('cca3'));
    });
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.query.set(params.get('q') ?? '');
      this.page.set(readPage(params.get('p')));
      this.region.set(readRegion(params.get('region')));
      this.returnTo.set(params.get('returnTo') === 'favorites' ? 'favorites' : 'countries');
    });
    this.data.load().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (countries) => this.favorites.reconcile(countries),
      error: () => undefined,
    });
  }

  toggleFavorite(): void {
    const selected = this.country();
    if (selected) this.favorites.toggle(selected.code);
  }

  formatNumber(value: number | null): string {
    return value === null ? 'No disponible' : new Intl.NumberFormat('es-MX').format(value);
  }
}

function readPage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function readRegion(value: string | null): string {
  const region = value?.trim();
  return region && ['África', 'América', 'Asia', 'Europa', 'Oceanía', 'Antártida'].includes(region)
    ? region
    : 'Todos';
}
