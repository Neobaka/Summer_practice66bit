import { Navigate, Route, Routes } from 'react-router-dom'
import { ThemeToggle } from '../features/theme/ThemeToggle'
import { useAppSelector } from './hooks'
import { EmployeeProfilePage } from '../pages/EmployeeProfilePage'
import { EmployeesPage } from '../pages/EmployeesPage'
import { NotFoundPage } from '../pages/NotFoundPage'

function App() {
  const theme = useAppSelector((state) => state.theme.current)

  return (
    <div className="app" data-theme={theme}>
      <header className="app-header">
        <div className="page-shell header-content">
          <p className="logo">66bit</p>
          <div className="header-right">
            <p className="header-contact">+7 343 290 84 76</p>
            <p className="header-contact">info@66bit.ru</p>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<EmployeesPage />} />
          <Route path="/employee/:id" element={<EmployeeProfilePage />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
