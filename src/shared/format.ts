export const formatDate = (value?: string): string => {
  if (!value) {
    return '-'
  }

  const parsed = new Date(value)
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleDateString('ru-RU')
  }

  return value
}
