import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { defaultFilters, type EmployeeFilters, type Gender, type Position, type Technology } from '../employees/types'

type FiltersState = EmployeeFilters

const initialState: FiltersState = defaultFilters

type ClearFilterPayload =
  | { group: 'gender'; value?: Gender }
  | { group: 'position'; value?: Position }
  | { group: 'technology'; value?: Technology }

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setAllFilters: (_state, action: PayloadAction<EmployeeFilters>) => action.payload,
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload
    },
    setGender: (state, action: PayloadAction<Gender[]>) => {
      state.gender = action.payload
    },
    setPosition: (state, action: PayloadAction<Position[]>) => {
      state.position = action.payload
    },
    setTechnology: (state, action: PayloadAction<Technology[]>) => {
      state.technology = action.payload
    },
    clearFilter: (state, action: PayloadAction<ClearFilterPayload>) => {
      const { group, value } = action.payload
      if (!value) {
        if (group === 'gender') {
          state.gender = []
        } else if (group === 'position') {
          state.position = []
        } else {
          state.technology = []
        }
        return
      }
      if (group === 'gender') {
        state.gender = state.gender.filter((item) => item !== value)
      } else if (group === 'position') {
        state.position = state.position.filter((item) => item !== value)
      } else {
        state.technology = state.technology.filter((item) => item !== value)
      }
    },
    resetFilters: () => defaultFilters,
  },
})

export const {
  setAllFilters,
  setSearch,
  setGender,
  setPosition,
  setTechnology,
  clearFilter,
  resetFilters,
} = filtersSlice.actions
export const filtersReducer = filtersSlice.reducer
