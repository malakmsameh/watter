import { createSlice } from '@reduxjs/toolkit'

const coursesSlice = createSlice({
  name: 'courses',
  initialState: {
    items: [],
    pagination: { current_page: 1, last_page: 1, total: 0 },
    loading: false,
    error: '',
  },
  reducers: {
    coursesLoading(state) {
      state.loading = true
      state.error = ''
    },
    coursesLoaded(state, action) {
      state.loading = false
      state.items = action.payload.items
      state.pagination = action.payload.pagination
    },
    coursesFailed(state, action) {
      state.loading = false
      state.error = action.payload
    },
    courseUpdated(state, action) {
      const index = state.items.findIndex((course) => course.id === action.payload.id)
      if (index !== -1) state.items[index] = { ...state.items[index], ...action.payload }
    },
  },
})

export const { coursesLoading, coursesLoaded, coursesFailed, courseUpdated } = coursesSlice.actions
export default coursesSlice.reducer
