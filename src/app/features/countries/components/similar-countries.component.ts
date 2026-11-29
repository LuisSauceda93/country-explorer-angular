import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SimilarCountry } from '../../../core/data/country.model';

@Component({
  imports: [RouterLink],
  selector: 'app-similar-countries',
  styleUrl: './similar-countries.component.scss',
  templateUrl: './similar-countries.component.html',
})
export class SimilarCountriesComponent {
  readonly items = input.required<readonly SimilarCountry[]>();
}
