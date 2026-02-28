import { useEffect, useRef } from 'react'
import chevronPng from '../assets/chevron.png'



type FilterDropdownProps<T extends string> = {
  label: string
  isOpen: boolean
  onToggle: () => void
  options: readonly T[]
  selectedValues: T[]
  onSelect: (value: T) => void
  optionLabel?: (value: T) => string
}

export const FilterDropdown = <T extends string>({
  label,
  isOpen,
  onToggle,
  options,
  selectedValues,
  onSelect,
  optionLabel,
}: FilterDropdownProps<T>) => {
  const rootRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const onDocumentMouseDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        onToggle()
      }
    }

    document.addEventListener('mousedown', onDocumentMouseDown)
    return () => document.removeEventListener('mousedown', onDocumentMouseDown)
  }, [isOpen, onToggle])

  return (
    <div className="filter-root" ref={rootRef}>
      <button className="filter-trigger" type="button" onClick={onToggle}>
        {label} <img
                  src={chevronPng}
                  alt=""
                  aria-hidden="true"
                  className={`chevron-icon ${isOpen ? 'open' : ''}`}/>
      </button>

      {isOpen && (
        <div className="filter-dropdown">
          {options.map((option) => {
            const isChecked = selectedValues.includes(option)
            return (
              <button key={option} className="filter-option" type="button" onClick={() => onSelect(option)}>
                <span>{optionLabel ? optionLabel(option) : option}</span>
                <span className={`checkbox ${isChecked ? 'checked' : ''}`} />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
