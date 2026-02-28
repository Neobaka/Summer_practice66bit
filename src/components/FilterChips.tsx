import type { Gender, Position, Technology } from '../features/employees/types'

type FilterGroup = 'gender' | 'position' | 'technology'
type FilterValue = Gender | Position | Technology

type FilterChip = {
  id: string
  group: FilterGroup
  value: FilterValue
  label: string
}

type FilterChipsProps = {
  chips: FilterChip[]
  onDelete: (group: FilterGroup, value: FilterValue) => void
}

export const FilterChips = ({ chips, onDelete }: FilterChipsProps) => {
  if (chips.length === 0) {
    return null
  }

  return (
    <div className="filter-chips">
      {chips.map((chip) => (
        <button key={chip.id} type="button" className="filter-chip" onClick={() => onDelete(chip.group, chip.value)}>
          <span className="chip-close">x</span> {chip.label}
        </button>
      ))}
    </div>
  )
}
