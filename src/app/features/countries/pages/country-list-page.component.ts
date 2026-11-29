import { Component, DestroyRef, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CountryDataService } from '../../../core/data/country-data.service';
import { FavoritesService } from '../../../core/favorites/favorites.service';
import { CountryCardComponent } from '../components/country-card.component';

@Component({
  imports: [CountryCardComponent],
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
  readonly regions = ['Todos', 'África', 'América', 'Asia', 'Europa', 'Oceanía'] as const;
  readonly countryCount = computed(() => this.data.countries().length);
  readonly results = computed(() => {
    const queryResults = this.data.search(this.query());
    const selectedLabel = normalizeRegion(this.selectedRegion());
    if (selectedLabel === 'todos') return queryResults;
    const selected = selectedLabel === 'europa' ? 'europe' : selectedLabel;
    return selected === 'america'
      ? queryResults.filter((country) => normalizeRegion(country.region ?? '').startsWith('america'))
      : queryResults.filter((country) => normalizeRegion(country.region ?? '') === selected);
  });

  ngOnInit(): void {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.query.set(params.get('q') ?? '');
    });
    this.loadCountries();
  }

  updateSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.query.set(value);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: value.trim() || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  selectRegion(region: string): void {
    this.selectedRegion.set(region);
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

function normalizeRegion(value: string): string {
  return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
}
