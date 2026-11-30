import { Service } from '@angular/core';
import { Country, SimilarCountry, SimilarityReason, SimilarityTrait } from '../data/country.model';

const TRAIT_WEIGHT = 0.25;

@Service()
export class CountrySimilarityService {
  findSimilar(selected: Country, countries: readonly Country[], limit = 3): readonly SimilarCountry[] {
    const populationRange = getLogRange(countries.map((country) => country.population));
    const areaRange = getLogRange(countries.map((country) => country.area));
    const maxLanguages = Math.max(0, ...countries.map((country) => country.languageCount ?? 0));

    return countries
      .filter((candidate) => candidate.code !== selected.code)
      .flatMap((candidate) => {
        const reasons = this.reasonsFor(
          selected,
          candidate,
          maxLanguages,
          populationRange,
          areaRange,
        );
        if (reasons.length === 0) return [];
        const availableWeight = reasons.length * TRAIT_WEIGHT;
        const score = Math.round(
          (reasons.reduce((sum, reason) => sum + reason.similarity * TRAIT_WEIGHT, 0) /
            availableWeight) *
            100,
        );
        const normalizedReasons = reasons
          .map((reason) => ({
            ...reason,
            contribution: (reason.similarity * TRAIT_WEIGHT) / availableWeight,
          }))
          .sort((a, b) => b.contribution - a.contribution || a.label.localeCompare(b.label, 'es'));
        return [{ country: candidate, score, reasons: normalizedReasons }];
      })
      .sort(
        (a, b) =>
          b.score - a.score ||
          a.country.commonName.localeCompare(b.country.commonName, 'es', { sensitivity: 'base' }) ||
          a.country.code.localeCompare(b.country.code),
      )
      .slice(0, limit);
  }

  private reasonsFor(
    selected: Country,
    candidate: Country,
    maxLanguages: number,
    populationRange: LogRange | null,
    areaRange: LogRange | null,
  ): SimilarityReason[] {
    const reasons: SimilarityReason[] = [];
    if (selected.region && candidate.region) {
      const same = normalizeText(selected.region) === normalizeText(candidate.region);
      reasons.push({
        trait: 'region',
        label: 'Región',
        similarity: same ? 1 : 0,
        contribution: 0,
        explanation: same
          ? `Comparte la región ${candidate.displayRegion ?? candidate.region}.`
          : `Pertenece a ${candidate.displayRegion ?? candidate.region}; el país seleccionado está en ${selected.displayRegion ?? selected.region}.`,
      });
    }
    if (selected.languageCount !== null && candidate.languageCount !== null && maxLanguages > 0) {
      const difference = Math.abs(selected.languageCount - candidate.languageCount);
      reasons.push({
        trait: 'languageCount',
        label: 'Cantidad de idiomas',
        similarity: clamp(1 - difference / maxLanguages),
        contribution: 0,
        explanation: `Cuenta con ${candidate.languageCount} ${candidate.languageCount === 1 ? 'idioma' : 'idiomas'}; hay una diferencia de ${difference} respecto al país consultado.`,
      });
    }
    this.addNumericReason(reasons, 'population', 'Población', selected.population, candidate.population, populationRange);
    this.addNumericReason(reasons, 'area', 'Área', selected.area, candidate.area, areaRange);
    return reasons;
  }

  private addNumericReason(
    reasons: SimilarityReason[],
    trait: 'population' | 'area',
    label: string,
    selectedValue: number | null,
    candidateValue: number | null,
    range: LogRange | null,
  ): void {
    if (selectedValue === null || candidateValue === null || !range) return;
    const selectedLog = Math.log1p(selectedValue);
    const candidateLog = Math.log1p(candidateValue);
    const similarity = range.max === range.min
      ? 1
      : clamp(1 - Math.abs((selectedLog - range.min) / (range.max - range.min) - (candidateLog - range.min) / (range.max - range.min)));
    reasons.push({
      trait,
      label,
      similarity,
      contribution: 0,
      explanation: `${label}: ${formatNumber(candidateValue)} frente a ${formatNumber(selectedValue)} para el país consultado.`,
    });
  }
}

interface LogRange {
  readonly min: number;
  readonly max: number;
}

function getLogRange(values: readonly (number | null)[]): LogRange | null {
  const valid = values.filter((value): value is number => value !== null && value > 0).map(Math.log1p);
  return valid.length ? { min: Math.min(...valid), max: Math.max(...valid) } : null;
}

function normalizeText(value: string): string {
  return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 }).format(value);
}
