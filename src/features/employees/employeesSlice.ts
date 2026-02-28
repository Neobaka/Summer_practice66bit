import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { RootState } from '../../app/store'
import { fetchEmployeesApi } from './employeesApi'
import type { Employee } from './types'

const PAGE_SIZE = 20

type EmployeesState = {
  items: Employee[]
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  page: number
  hasMore: boolean
  querySignature: string
}

const initialState: EmployeesState = {
  items: [],
  status: 'idle',
  error: null,
  page: 1,
  hasMore: true,
  querySignature: '',
}

export const fetchEmployees = createAsyncThunk<
  { items: Employee[]; hasMore: boolean; reset: boolean },
  { reset: boolean; signature: string },
  { state: RootState; rejectValue: string }
>(
  'employees/fetchEmployees',
  async ({ reset }, { getState, rejectWithValue }) => {
    const state = getState()
    const page = reset ? 1 : state.employees.page

    try {
      const result = await fetchEmployeesApi({
        filters: state.filters,
        page,
        pageSize: PAGE_SIZE,
      })

      return {
        items: result.items,
        hasMore: result.hasMore,
        reset,
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Не удалось загрузить список сотрудников'
      return rejectWithValue(message)
    }
  },
  {
    condition: ({ reset, signature }, { getState }) => {
      const state = getState() as RootState
      if (state.employees.status === 'loading') {
        return false
      }
      if (!reset && !state.employees.hasMore) {
        return false
      }
      if (!reset && state.employees.querySignature !== signature) {
        return false
      }
      return true
    },
  },
)

const employeesSlice = createSlice({
  name: 'employees',
  initialState,
  reducers: {
    resetEmployeesForQuery: (state, action: { payload: string }) => {
      state.items = []
      state.status = 'idle'
      state.error = null
      state.page = 1
      state.hasMore = true
      state.querySignature = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.hasMore = action.payload.hasMore
        state.items = action.payload.reset
          ? action.payload.items
          : [...state.items, ...action.payload.items.filter((next) => !state.items.some((item) => item.id === next.id))]
        state.page = action.payload.reset ? 2 : state.page + 1
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Не удалось загрузить список сотрудников'
      })
  },
})

export const { resetEmployeesForQuery } = employeesSlice.actions
export const employeesReducer = employeesSlice.reducer
