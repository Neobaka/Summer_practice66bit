import type { Gender, Position } from '../features/employees/types'

const positionMap: Record<Position, string> = {
  Frontend: 'Frontend-разработчик',
  Backend: 'Backend-разработчик',
  Analyst: 'Аналитик',
  Manager: 'Менеджер',
  Designer: 'Дизайнер',
  Fullstack: 'Fullstack',
}

const genderMap: Record<Gender, string> = {
  Male: 'мужчина',
  Female: 'женщина',
}

export const getPositionLabel = (value?: string): string => {
  if (!value) {
    return '-'
  }
  return positionMap[value as Position] ?? value
}

export const getGenderLabel = (value?: string): string => {
  if (!value) {
    return '-'
  }
  return genderMap[value as Gender] ?? value
}
