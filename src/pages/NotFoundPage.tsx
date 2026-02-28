import { Link } from 'react-router-dom'

export const NotFoundPage = () => (
  <section className="not-found">
    <h2>404</h2>
    <p>Страница не найдена.</p>
    <Link to="/">Перейти к списку сотрудников</Link>
  </section>
)
