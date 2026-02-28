import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { fetchEmployeeByIdApi } from '../features/employees/employeesApi'
import type { Employee } from '../features/employees/types'
import { formatDate } from '../shared/format'
import { getPositionLabel } from '../shared/labels'

type ProfileState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; employee: Employee }

const getInitials = (fullName: string): string =>
  fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')

export const EmployeeProfilePage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const [state, setState] = useState<ProfileState>({ status: 'loading' })

  useEffect(() => {
    if (!id) {
      setState({ status: 'error', message: 'Некорректный идентификатор сотрудника.' })
      return
    }

    let isCancelled = false

    fetchEmployeeByIdApi(id)
      .then((employee) => {
        if (!isCancelled) {
          setState({ status: 'success', employee })
        }
      })
      .catch((error) => {
        if (isCancelled) {
          return
        }

        if (error instanceof Error && error.message === 'NOT_FOUND') {
          setState({ status: 'error', message: 'Сотрудник с таким ID не найден.' })
          return
        }

        setState({
          status: 'error',
          message: error instanceof Error ? error.message : 'Не удалось загрузить профиль сотрудника.',
        })
      })

    return () => {
      isCancelled = true
    }
  }, [id])

  const fromSearch = (location.state as { fromSearch?: string } | null)?.fromSearch ?? ''
  const breadcrumbName = useMemo(() => {
    if (state.status !== 'success') {
      return 'Профиль'
    }

    return state.employee.fullName
  }, [state])

  return (
    <section className="page-shell">
      <nav className="breadcrumbs">
        <button className="crumb-link" type="button" onClick={() => navigate({ pathname: '/', search: fromSearch })}>
          Список сотрудников
        </button>
        <span className="crumb-ellipsis">{breadcrumbName}</span>
      </nav>

      {state.status === 'loading' && <p className="status-message">Загрузка профиля...</p>}
      {state.status === 'error' && <p className="error-message">{state.message}</p>}

      {state.status === 'success' && (
        <>
          <article className="profile-hero">
            {state.employee.avatarUrl ? (
              <img src={state.employee.avatarUrl} alt={state.employee.fullName} className="avatar" />
            ) : (
              <div className="avatar placeholder">{getInitials(state.employee.fullName)}</div>
            )}

            <div className="profile-hero-info">
              <h1 className="profile-name">{state.employee.fullName}</h1>
              <p className="profile-position">{getPositionLabel(state.employee.position)}</p>
              <div className="profile-tags">
                {state.employee.technologies.map((technology) => (
                  <span key={technology} className="profile-tag">
                    {technology}
                  </span>
                ))}
              </div>
            </div>
          </article>

          <section className="profile-section">
            <h2 className="section-title">Основная информация</h2>
            <div className="profile-details">
              <p>Контактный телефон:</p>
              <p>{state.employee.phone ?? '-'}</p>
              <p>Дата рождения:</p>
              <p>{formatDate(state.employee.birthDate)}</p>
              <p>Дата устройства:</p>
              <p>{formatDate(state.employee.employmentDate)}</p>
            </div>
          </section>
        </>
      )}
    </section>
  )
}
