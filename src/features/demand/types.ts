/* V-11 (Design Book p16): vendor-service D-79 P10 `/v1/vendor/demand/*` (own FarmX sales only). */

/** GET /vendor/demand/skus (API #91). */
export interface DemandSku {
  sku: string;
  item: string;
  pack: string;
  /** Under 12 months of history: low confidence, labelled as such. */
  monthsOfHistory: number;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
}

/** GET /vendor/demand/skus/{sku}/forecast (API #92). */
export interface Forecast {
  sku: string;
  /** Under 52 weeks of sales: actuals only, no forecast. */
  status: 'OK' | 'INSUFFICIENT_DATA';
  weeksAvailable: number;
  weeksNeeded: number;
  /** How the forecast is made (seasonal-naive), or why there is none. */
  basis: string;
  /** null when nothing sold in the weeks it is measured on. */
  accuracyPct: number | null;
  /** null when stock is not known or nothing is expected. */
  weeksOfCover: number | null;
  points: { period: string; actual: number | null; forecast: number | null; low: number | null; high: number | null }[];
}

/** GET …/territory-offtake (API #93): own sales only; a cell with under 25 buying farms is null. */
export interface TerritoryOfftake {
  months: string[];
  rows: { territory: string; values: (number | null)[] }[];
}

/** GET …/seasonal-index (API #94): 100 = an average month. */
export interface SeasonalIndex {
  /** Under 12 complete months of sales: no index. */
  status: 'OK' | 'INSUFFICIENT_DATA';
  monthsAvailable: number;
  months: { month: string; index: number }[];
}

/** GET /vendor/demand/replenishment-suggestions (API #95). */
export interface Suggestion {
  suggestionId: string;
  node: string;
  sku: string;
  item: string;
  suggestedQty: number;
  reason: string;
  status: 'OPEN' | 'ACCEPTED' | 'REJECTED';
  /** Draft quotation created on accept (API #96). */
  quotationId: string | null;
}
