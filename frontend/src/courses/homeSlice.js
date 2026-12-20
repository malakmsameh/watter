import { createSlice } from '@reduxjs/toolkit'

const homeSlice = createSlice({
  name: 'homeDiscovery',
  initialState: {
    featured: [], popular: [], recommended: [], instruments: [], student: false,
    loading: false, error: '', retry: 0,
  },
  reducers: {
    discoveryLoading(state) {
      state.loading = true
      state.error = ''
    },
    discoveryLoaded(state, action) {
      Object.assign(state, action.payload, { loading: false })
    },
    discoveryFailed(state, action) {
      state.loading = false
      state.error = action.payload
    },
    discoveryRetried(state) {
      state.retry += 1
    },
  },
})

export const { discoveryLoading, discoveryLoaded, discoveryFailed, discoveryRetried } = homeSlice.actions
export default homeSlice.reducer
