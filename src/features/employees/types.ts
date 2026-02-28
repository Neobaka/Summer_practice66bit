export const genders = ['Male', 'Female'] as const
export const positions = ['Frontend', 'Backend', 'Analyst', 'Manager', 'Designer', 'Fullstack'] as const
export const technologies = ['CSharp', 'React', 'Java', 'PHP', 'Figma', 'Word'] as const

export type Gender = (typeof genders)[number]
export type Position = (typeof positions)[number]
export type Technology = (typeof technologies)[number]

export type Employee = {
  id: number
  firstName: string
  middleName?: string
  lastName: string
  fullName: string
  email?: string
  phone?: string
  position?: Position
  gender?: Gender
  technologies: string[]
  department?: string
  about?: string
  avatarUrl?: string
  birthDate?: string
  employmentDate?: string
  raw: Record<string, unknown>
}

export type EmployeeFilters = {
  search: string
  gender: Gender[]
  position: Position[]
  technology: Technology[]
}

export const defaultFilters: EmployeeFilters = {
  search: '',
  gender: [],
  position: [],
  technology: [],
}
