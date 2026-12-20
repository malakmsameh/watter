import { createSlice } from '@reduxjs/toolkit'

export const defaultFilters = {
  search: '',
  categoryIds: [],
  level: '',
}
const params = new URLSearchParams(window.location.search)

const catalogSlice = createSlice({
  name: 'catalog',
  initialState: {
    filters: {
      ...defaultFilters,
      categoryIds: [...params.getAll('category_ids[]'), params.get('category_id')].filter(Boolean),
      level: params.get('level') || '',
    },
    page: 1,
    items: [],
    pagination: { current_page: 1, last_page: 1, total: 0 },
    loading: false,
    error: '',
    retry: 0,
  },
  reducers: {
    filtersApplied(state, action) {
      state.filters = action.payload
      state.page = 1
    },
    pageChanged(state, action) {
      state.page = action.payload
    },
    catalogLoading(state) {
      state.loading = true
      state.error = ''
    },
    catalogLoaded(state, action) {
      state.loading = false
      state.items = action.payload.items
      state.pagination = action.payload.pagination
    },
    catalogFailed(state, action) {
      state.loading = false
      state.error = action.payload
    },
    catalogRetried(state) {
      state.retry += 1
    },
  },
})

export const {
  filtersApplied, pageChanged, catalogLoading, catalogLoaded, catalogFailed, catalogRetried,
} = catalogSlice.actions

export default catalogSlice.reducer
