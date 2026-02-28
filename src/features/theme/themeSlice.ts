import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export type ThemeMode = 'light' | 'dark'

const THEME_STORAGE_KEY = 'ui.theme.v1'

const readStoredTheme = (): ThemeMode => {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') {
      return stored
    }
  } catch {
    return 'light'
  }
  return 'light'
}

const writeStoredTheme = (theme: ThemeMode): void => {
  localStorage.setItem(THEME_STORAGE_KEY, theme)
}

type ThemeState = {
  current: ThemeMode
}

const initialState: ThemeState = {
  current: readStoredTheme(),
}

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.current = action.payload
      writeStoredTheme(action.payload)
    },
    toggleTheme: (state) => {
      state.current = state.current === 'light' ? 'dark' : 'light'
      writeStoredTheme(state.current)
    },
  },
})

export const { toggleTheme, setTheme } = themeSlice.actions
export const themeReducer = themeSlice.reducer
