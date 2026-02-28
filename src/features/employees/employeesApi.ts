import type { Employee, EmployeeFilters, Gender, Position } from './types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() ?? ''
const EMPLOYEE_API = `${API_BASE_URL}/api/Employee`

type EmployeeResponse = {
  items?: unknown[]
  data?: unknown[]
  employees?: unknown[]
  page?: number
  totalPages?: number
  totalCount?: number
  hasNext?: boolean
}

type FetchEmployeesParams = {
  filters: EmployeeFilters
  page: number
  pageSize: number
}

export type FetchEmployeesResult = {
  items: Employee[]
  hasMore: boolean
}

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0

const asNumber = (value: unknown): number | undefined => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }

  if (typeof value === 'string') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : undefined
  }

  return undefined
}

const toGender = (value: unknown): Gender | undefined =>
  value === 'Male' || value === 'male' || value === 'Мужчина'
    ? 'Male'
    : value === 'Female' || value === 'female' || value === 'Женщина'
      ? 'Female'
      : undefined

const toPosition = (value: unknown): Position | undefined =>
  value === 'Frontend' || value === 'frontend' || value === 'Frontend-разработчик'
    ? 'Frontend'
    : value === 'Backend' || value === 'backend' || value === 'Backend-разработчик'
      ? 'Backend'
      : value === 'Analyst' || value === 'analyst' || value === 'Аналитик'
        ? 'Analyst'
        : value === 'Manager' || value === 'manager' || value === 'Менеджер'
          ? 'Manager'
          : value === 'Designer' || value === 'designer' || value === 'Дизайнер'
            ? 'Designer'
            : value === 'Fullstack' || value === 'fullstack'
              ? 'Fullstack'
              : undefined

const toTechnology = (value: unknown): string | undefined => (isNonEmptyString(value) ? value.trim() : undefined)

const get = (obj: Record<string, unknown>, ...keys: string[]): unknown => {
  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null) {
      return obj[key]
    }
  }
  return undefined
}

const normalizeEmployee = (raw: unknown): Employee | null => {
  if (!raw || typeof raw !== 'object') {
    return null
  }

  const source = raw as Record<string, unknown>
  const id = asNumber(get(source, 'id', 'Id'))
  if (id === undefined) {
    return null
  }

  const firstNameRaw = get(source, 'firstName', 'FirstName')
  const middleNameRaw = get(source, 'middleName', 'MiddleName')
  const lastNameRaw = get(source, 'lastName', 'LastName')
  const fullNameRaw = get(source, 'fullName', 'FullName', 'fio', 'Fio', 'name', 'Name')

  const firstName = isNonEmptyString(firstNameRaw) ? firstNameRaw.trim() : ''
  const middleName = isNonEmptyString(middleNameRaw) ? middleNameRaw.trim() : undefined
  const lastName = isNonEmptyString(lastNameRaw) ? lastNameRaw.trim() : ''
  const fullName =
    (isNonEmptyString(fullNameRaw) && fullNameRaw.trim()) ||
    [lastName, firstName, middleName].filter(Boolean).join(' ') ||
    `Сотрудник #${id}`

  const technologiesRaw =
    get(source, 'technologies', 'Technologies', 'stack', 'Stack', 'technology', 'Technology') ?? []
  const technologies = (Array.isArray(technologiesRaw) ? technologiesRaw : [technologiesRaw])
    .map(toTechnology)
    .filter((item): item is string => Boolean(item))

  return {
    id,
    firstName,
    middleName,
    lastName,
    fullName,
    email: isNonEmptyString(get(source, 'email', 'Email')) ? String(get(source, 'email', 'Email')) : undefined,
    phone: isNonEmptyString(get(source, 'phone', 'Phone', 'phoneNumber', 'PhoneNumber'))
      ? String(get(source, 'phone', 'Phone', 'phoneNumber', 'PhoneNumber'))
      : undefined,
    position: toPosition(get(source, 'position', 'Position')),
    gender: toGender(get(source, 'gender', 'Gender')),
    technologies,
    department: isNonEmptyString(get(source, 'department', 'Department'))
      ? String(get(source, 'department', 'Department'))
      : undefined,
    about: isNonEmptyString(get(source, 'about', 'About', 'description', 'Description'))
      ? String(get(source, 'about', 'About', 'description', 'Description'))
      : undefined,
    avatarUrl: isNonEmptyString(get(source, 'avatarUrl', 'AvatarUrl', 'photoUrl', 'PhotoUrl'))
      ? String(get(source, 'avatarUrl', 'AvatarUrl', 'photoUrl', 'PhotoUrl'))
      : isNonEmptyString(get(source, 'photo', 'Photo'))
        ? String(get(source, 'photo', 'Photo'))
      : undefined,
    birthDate: isNonEmptyString(
      get(source, 'birthDate', 'BirthDate', 'birthdate', 'dateOfBirth', 'DateOfBirth', 'birthday', 'Birthday'),
    )
      ? String(get(source, 'birthDate', 'BirthDate', 'birthdate', 'dateOfBirth', 'DateOfBirth', 'birthday', 'Birthday'))
      : undefined,
    employmentDate: isNonEmptyString(
      get(
        source,
        'employmentDate',
        'EmploymentDate',
        'dateOfEmployment',
        'DateOfEmployment',
        'hireDate',
        'HireDate',
        'startDate',
        'StartDate',
      ),
    )
      ? String(
          get(
            source,
            'employmentDate',
            'EmploymentDate',
            'dateOfEmployment',
            'DateOfEmployment',
            'hireDate',
            'HireDate',
            'startDate',
            'StartDate',
          ),
        )
      : undefined,
    raw: source,
  }
}

const buildSearchParams = (params: FetchEmployeesParams): URLSearchParams => {
  const search = new URLSearchParams()
  const { filters, page, pageSize } = params

  search.set('Page', String(page))
  search.set('Count', String(pageSize))

  if (filters.search.trim()) {
    search.set('Name', filters.search.trim())
  }
  for (const gender of filters.gender) {
    search.append('Gender', gender)
  }
  for (const position of filters.position) {
    search.append('Position', position)
  }
  for (const technology of filters.technology) {
    search.append('Stack', technology)
  }

  return search
}

export const fetchEmployeesApi = async (params: FetchEmployeesParams): Promise<FetchEmployeesResult> => {
  const query = buildSearchParams(params)
  const response = await fetch(`${EMPLOYEE_API}?${query.toString()}`)

  if (!response.ok) {
    throw new Error(`Не удалось загрузить сотрудников (${response.status})`)
  }

  const payload: unknown = await response.json()
  const normalizedPayload = (payload ?? {}) as EmployeeResponse | unknown[]
  const list = Array.isArray(normalizedPayload)
    ? normalizedPayload
    : normalizedPayload.items ?? normalizedPayload.data ?? normalizedPayload.employees ?? []

  const items = list.map(normalizeEmployee).filter((employee): employee is Employee => employee !== null)

  const hasNextFromResponse = !Array.isArray(normalizedPayload) ? normalizedPayload.hasNext : undefined
  const totalPages = !Array.isArray(normalizedPayload) ? normalizedPayload.totalPages : undefined

  return {
    items,
    hasMore:
      typeof hasNextFromResponse === 'boolean'
        ? hasNextFromResponse
        : typeof totalPages === 'number'
          ? params.page < totalPages
          : items.length === params.pageSize,
  }
}

export const fetchEmployeeByIdApi = async (id: string): Promise<Employee> => {
  const response = await fetch(`${EMPLOYEE_API}/${encodeURIComponent(id)}`)

  if (response.status === 404) {
    throw new Error('NOT_FOUND')
  }

  if (!response.ok) {
    throw new Error(`Не удалось загрузить сотрудника (${response.status})`)
  }

  const payload = await response.json()
  const employee = normalizeEmployee(payload)

  if (!employee) {
    throw new Error('NOT_FOUND')
  }

  return employee
}
