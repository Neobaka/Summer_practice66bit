import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { EmployeeTable } from '../components/EmployeeTable'
import { FilterChips } from '../components/FilterChips'
import { FilterDropdown } from '../components/FilterDropdown'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { fetchEmployees, resetEmployeesForQuery } from '../features/employees/employeesSlice'
import { type EmployeeFilters, type Gender, type Position, type Technology, genders, positions, technologies } from '../features/employees/types'
import { readFiltersFromStorage, writeFiltersToStorage } from '../features/filters/filterStorage'
import { clearFilter, setAllFilters } from '../features/filters/filtersSlice'
import { buildQueryFromFilters, makeFilterSignature, parseFiltersFromQuery } from '../features/filters/queryFilters'
import { getGenderLabel, getPositionLabel } from '../shared/labels'

type OpenFilterId = null | 'gender' | 'position' | 'technology'

export const EmployeesPage = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const employeesState = useAppSelector((state) => state.employees)
  const filters = useAppSelector((state) => state.filters)
  const [draft, setDraft] = useState<EmployeeFilters>(filters)
  const [openFilter, setOpenFilter] = useState<OpenFilterId>(null)
  const [isHydrated, setIsHydrated] = useState(false)
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const isInitializedRef = useRef(false)

  useEffect(() => {
    if (isInitializedRef.current) {
      return
    }

    isInitializedRef.current = true
    const fromQuery = parseFiltersFromQuery(location.search)
    const fromStorage = readFiltersFromStorage()
    const hasQueryParams = new URLSearchParams(location.search).toString().length > 0
    const initialFilters = hasQueryParams ? fromQuery : fromStorage

    setDraft(initialFilters)
    dispatch(setAllFilters(initialFilters))

    if (!hasQueryParams) {
      navigate({ search: buildQueryFromFilters(initialFilters) }, { replace: true })
    }

    setIsHydrated(true)
  }, [dispatch, location.search, navigate])

  const signature = useMemo(() => makeFilterSignature(filters), [filters])

  useEffect(() => {
    if (!isHydrated) {
      return
    }

    writeFiltersToStorage(filters)
    const query = buildQueryFromFilters(filters)
    if (location.search !== query) {
      navigate({ search: query }, { replace: true })
    }

    dispatch(resetEmployeesForQuery(signature))
    dispatch(fetchEmployees({ reset: true, signature }))
  }, [dispatch, filters, isHydrated, location.search, navigate, signature])

  useEffect(() => {
    if (!isHydrated || !employeesState.hasMore || employeesState.status === 'loading') {
      return
    }

    const target = sentinelRef.current
    if (!target) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          dispatch(fetchEmployees({ reset: false, signature }))
        }
      },
      { rootMargin: '120px' },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [dispatch, employeesState.hasMore, employeesState.status, isHydrated, signature])

  const filterChips = useMemo(
    () => [
      ...filters.position.map((value) => ({
        id: `position-${value}`,
        group: 'position' as const,
        value,
        label: getPositionLabel(value),
      })),
      ...filters.gender.map((value) => ({
        id: `gender-${value}`,
        group: 'gender' as const,
        value,
        label: getGenderLabel(value),
      })),
      ...filters.technology.map((value) => ({
        id: `technology-${value}`,
        group: 'technology' as const,
        value,
        label: value,
      })),
    ],
    [filters.gender, filters.position, filters.technology],
  )

  const applyDraft = () => {
    dispatch(setAllFilters(draft))
  }

  return (
    <section>
      <div className="page-shell">
        <nav className="breadcrumbs">
          <Link to="/">Главная</Link>
          <span>Список сотрудников</span>
        </nav>

        <div className="panel">
          <div className="title-row">
            <h1 className="page-title">Список сотрудников</h1>
            <div className="filters-row">
              <FilterDropdown
                label="Должность"
                isOpen={openFilter === 'position'}
                onToggle={() => setOpenFilter((prev) => (prev === 'position' ? null : 'position'))}
                options={positions}
                selectedValues={draft.position}
                optionLabel={getPositionLabel}
                onSelect={(value) => {
                  setDraft((prev) => ({
                    ...prev,
                    position: prev.position.includes(value)
                      ? prev.position.filter((item) => item !== value)
                      : [...prev.position, value],
                  }))
                }}
              />
              <FilterDropdown
                label="Пол"
                isOpen={openFilter === 'gender'}
                onToggle={() => setOpenFilter((prev) => (prev === 'gender' ? null : 'gender'))}
                options={genders}
                selectedValues={draft.gender}
                optionLabel={getGenderLabel}
                onSelect={(value) => {
                  setDraft((prev) => ({
                    ...prev,
                    gender: prev.gender.includes(value)
                      ? prev.gender.filter((item) => item !== value)
                      : [...prev.gender, value],
                  }))
                }}
              />
              <FilterDropdown
                label="Стек технологий"
                isOpen={openFilter === 'technology'}
                onToggle={() => setOpenFilter((prev) => (prev === 'technology' ? null : 'technology'))}
                options={technologies}
                selectedValues={draft.technology}
                onSelect={(value) => {
                  setDraft((prev) => ({
                    ...prev,
                    technology: prev.technology.includes(value)
                      ? prev.technology.filter((item) => item !== value)
                      : [...prev.technology, value],
                  }))
                }}
              />
            </div>
          </div>

          <input
            type="text"
            className="search-input"
            placeholder="Поиск"
            value={draft.search}
            onChange={(event) => setDraft((prev) => ({ ...prev, search: event.target.value }))}
          />
        </div>
      </div>

      <div className="filters-summary">
        <div className="page-shell filters-summary-inner">
          <div className="chips-wrap">
            <p className="chips-label">Выбранные фильтры:</p>
            <FilterChips
              chips={filterChips}
              onDelete={(group, value) => {
                if (group === 'gender') {
                  dispatch(clearFilter({ group: 'gender', value: value as Gender }))
                  setDraft((prev) => ({ ...prev, gender: prev.gender.filter((item) => item !== (value as Gender)) }))
                  return
                }

                if (group === 'position') {
                  dispatch(clearFilter({ group: 'position', value: value as Position }))
                  setDraft((prev) => ({ ...prev, position: prev.position.filter((item) => item !== (value as Position)) }))
                  return
                }

                dispatch(clearFilter({ group: 'technology', value: value as Technology }))
                setDraft((prev) => ({
                  ...prev,
                  technology: prev.technology.filter((item) => item !== (value as Technology)),
                }))
              }}
            />
          </div>
          <button className="find-button" type="button" onClick={applyDraft}>
            Найти
          </button>
        </div>
      </div>

      <div className="page-shell list-content">
        {employeesState.status === 'failed' && <p className="error-message">{employeesState.error}</p>}
        {employeesState.status !== 'failed' && employeesState.items.length === 0 && employeesState.status !== 'loading' && (
          <p className="empty-message">Список сотрудников пуст.</p>
        )}
        {employeesState.items.length > 0 && (
          <EmployeeTable
            employees={employeesState.items}
            onRowClick={(employee) =>
              navigate(`/employee/${employee.id}`, {
                state: { fromSearch: location.search },
              })
            }
          />
        )}
        {employeesState.status === 'loading' && <p className="status-message">Загрузка...</p>}
        <div ref={sentinelRef} className="scroll-sentinel" />
      </div>
    </section>
  )
}
