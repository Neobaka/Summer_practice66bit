import { configureStore } from '@reduxjs/toolkit'
import { employeesReducer } from '../features/employees/employeesSlice'
import { filtersReducer } from '../features/filters/filtersSlice'
import { themeReducer } from '../features/theme/themeSlice'

export const store = configureStore({
  reducer: {
    employees: employeesReducer,
    filters: filtersReducer,
    theme: themeReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
