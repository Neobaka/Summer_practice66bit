import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { toggleTheme } from './themeSlice'
import sunIcon from '../../assets/Sun.png'
import nightIcon from '../../assets/Night.png'

export const ThemeToggle = () => {
  const dispatch = useAppDispatch()
  const currentTheme = useAppSelector((state) => state.theme.current)

  return (
    <button
      className={`theme-toggle ${currentTheme === 'dark' ? 'is-dark' : ''}`}
      type="button"
      onClick={() => dispatch(toggleTheme())}
      aria-label="Переключить тему"
    >
      <span className="theme-toggle-thumb">
        <img
          src={currentTheme === 'dark' ? sunIcon : nightIcon}
          alt=""
          aria-hidden="true"
          className="theme-toggle-icon"
        />
      </span>
    </button>
  )
}
