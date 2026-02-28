import { defaultFilters, type EmployeeFilters } from '../employees/types'

const FILTERS_STORAGE_KEY = 'employees.filters.v1'

const toArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string')
  }
  if (typeof value === 'string' && value) {
    return [value]
  }
  return []
}

export const readFiltersFromStorage = (): EmployeeFilters => {
  try {
    const raw = localStorage.getItem(FILTERS_STORAGE_KEY)
    if (!raw) {
      return defaultFilters
    }

    const parsed = JSON.parse(raw) as Partial<EmployeeFilters>
    return {
      search: parsed.search ?? '',
      gender: toArray(parsed.gender) as EmployeeFilters['gender'],
      position: toArray(parsed.position) as EmployeeFilters['position'],
      technology: toArray(parsed.technology) as EmployeeFilters['technology'],
    }
  } catch {
    return defaultFilters
  }
}

export const writeFiltersToStorage = (filters: EmployeeFilters): void => {
  localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters))
}
