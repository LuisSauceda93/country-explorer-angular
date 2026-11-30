import { Component, DestroyRef, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CountryDataService } from '../../../core/data/country-data.service';
import { FavoritesService } from '../../../core/favorites/favorites.service';
import { CountryCardComponent } from '../components/country-card.component';
import { PaginationControlsComponent } from '../components/pagination-controls.component';

@Component({
  imports: [CountryCardComponent, PaginationControlsComponent],
  selector: 'app-country-list-page',
  styleUrl: './country-list-page.component.scss',
  templateUrl: './country-list-page.component.html',
})
export class CountryListPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly data = inject(CountryDataService);
  private readonly favorites = inject(FavoritesService);

  readonly state = this.data.dataState;
  readonly dataErrorMessage = this.data.errorMessage;
  readonly query = signal(this.route.snapshot.queryParamMap.get('q') ?? '');
  readonly selectedRegion = signal('Todos');
  readonly page = signal(1);
  readonly pageSize = 24;
  readonly regions = ['Todos', 'África', 'América', 'Asia', 'Europa', 'Oceanía', 'Antártida'] as const;
  readonly countryCount = computed(() => this.data.countries().length);
  readonly results = computed(() => {
    const queryResults = this.data.search(this.query());
    const selectedLabel = normalizeRegion(this.selectedRegion());
    if (selectedLabel === 'todos') return queryResults;
    const selected = selectedLabel === 'antartida'
      ? 'antar'
      : selectedLabel === 'europa'
        ? 'europe'
        : selectedLabel;
    return selected === 'america'
      ? queryResults.filter((country) => normalizeRegion(country.region ?? '').startsWith('america'))
      : selected === 'antar'
        ? queryResults.filter((country) => normalizeRegion(country.region ?? '').startsWith('antar'))
        : queryResults.filter((country) => normalizeRegion(country.region ?? '') === selected);
  });
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.results().length / this.pageSize)));
  readonly currentPage = computed(() => Math.min(this.page(), this.pageCount()));
  readonly visibleResults = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.results().slice(start, start + this.pageSize);
  });
  readonly pageSummary = computed(() => {
    const total = this.results().length;
    const first = total ? (this.currentPage() - 1) * this.pageSize + 1 : 0;
    return `Mostrando ${first}–${Math.min(this.currentPage() * this.pageSize, total)} de ${total} países`;
  });

  ngOnInit(): void {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.query.set(params.get('q') ?? '');
      this.page.set(readPage(params.get('p')));
      this.selectedRegion.set(readRegion(params.get('region')));
    });
    this.loadCountries();
  }

  updateSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.query.set(value);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: value.trim() || null, p: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  selectRegion(region: string): void {
    this.selectedRegion.set(region);
    this.page.set(1);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { p: null, region: region === 'Todos' ? null : region },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  selectPage(page: number): void {
    const nextPage = Math.min(Math.max(page, 1), this.pageCount());
    this.page.set(nextPage);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { p: nextPage > 1 ? nextPage : null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  retry(): void {
    this.loadCountries();
  }

  private loadCountries(): void {
    this.data.load().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (countries) => this.favorites.reconcile(countries),
      error: () => undefined,
    });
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

function normalizeRegion(value: string): string {
  return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
}
