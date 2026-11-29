import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CountryDataService } from '../../../core/data/country-data.service';
import { FavoritesService } from '../../../core/favorites/favorites.service';
import { CountryCardComponent } from '../components/country-card.component';

@Component({
  imports: [CountryCardComponent, RouterLink],
  selector: 'app-favorites-page',
  styleUrl: './favorites-page.component.scss',
  templateUrl: './favorites-page.component.html',
})
export class FavoritesPageComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly data = inject(CountryDataService);
  private readonly favorites = inject(FavoritesService);

  readonly state = this.data.dataState;
  readonly dataErrorMessage = this.data.errorMessage;
  readonly query = signal(this.route.snapshot.queryParamMap.get('q') ?? '');
  readonly countries = computed(() => {
    const codes = new Set(this.favorites.codes());
    return this.data.countries().filter((country) => codes.has(country.code));
  });

  ngOnInit(): void {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.query.set(params.get('q') ?? '');
    });
    this.data.load().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (countries) => this.favorites.reconcile(countries),
      error: () => undefined,
    });
  }

  retry(): void {
    this.data.load().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (countries) => this.favorites.reconcile(countries),
      error: () => undefined,
    });
  }

}
