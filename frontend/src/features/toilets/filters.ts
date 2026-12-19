import type { ToiletFilters } from './types';

/** Filters offered on the Search tab. Add a line here to offer another one. */
export const QUICK_FILTERS = [
  { id: 'free', label: 'Free', filters: { paid: false } },
  { id: 'guarded', label: 'Guarded', filters: { guarded: true } },
  { id: 'women', label: 'Safe for women', filters: { safeForWomen: true } },
  { id: 'rating', label: 'Rated 4 and up', filters: { minRating: 4 } },
  { id: 'open', label: 'Open 24 hours', filters: { features: ['OPEN_24_HOURS'] } },
  { id: 'wheelchair', label: 'Wheelchair access', filters: { features: ['WHEELCHAIR_ACCESS'] } },
  { id: 'baby', label: 'Baby changing', filters: { features: ['BABY_CHANGING'] } },
] as const satisfies readonly { id: string; label: string; filters: ToiletFilters }[];

export type QuickFilterId = (typeof QUICK_FILTERS)[number]['id'];

/** Merges the selected filters into one. A toilet has to match all of them. */
export function combineFilters(selected: readonly QuickFilterId[]): ToiletFilters {
  const combined: ToiletFilters = {};
  for (const option of QUICK_FILTERS) {
    if (!selected.includes(option.id)) continue;
    const { features, ...rest }: ToiletFilters = option.filters;
    Object.assign(combined, rest);
    if (features) {
      combined.features = [...(combined.features ?? []), ...features];
    }
  }
  return combined;
}
