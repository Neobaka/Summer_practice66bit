import { defaultFilters, genders, positions, technologies, type EmployeeFilters } from '../employees/types'

const parseArray = <T extends string>(params: URLSearchParams, key: string, allowed: readonly T[]): T[] =>
  params
    .getAll(key)
    .filter((value): value is T => allowed.includes(value as T))

export const parseFiltersFromQuery = (queryString: string): EmployeeFilters => {
  const params = new URLSearchParams(queryString)

  return {
    search: params.get('search')?.trim() ?? defaultFilters.search,
    gender: parseArray(params, 'gender', genders),
    position: parseArray(params, 'position', positions),
    technology: parseArray(params, 'technology', technologies),
  }
}

export const buildQueryFromFilters = (filters: EmployeeFilters): string => {
  const params = new URLSearchParams()

  if (filters.search.trim()) {
    params.set('search', filters.search.trim())
  }

  for (const gender of filters.gender) {
    params.append('gender', gender)
  }
  for (const position of filters.position) {
    params.append('position', position)
  }
  for (const technology of filters.technology) {
    params.append('technology', technology)
  }

  const value = params.toString()
  return value ? `?${value}` : ''
}

export const makeFilterSignature = (filters: EmployeeFilters): string =>
  JSON.stringify({
    search: filters.search.trim().toLowerCase(),
    gender: [...filters.gender].sort(),
    position: [...filters.position].sort(),
    technology: [...filters.technology].sort(),
  })
