import { createSlice } from '@reduxjs/toolkit'

const coursePageSlice = createSlice({
  name: 'coursePage',
  initialState: {
    course: null, student: false, enrollment: null,
    loading: false, enrolling: false,
    loadError: '', enrollError: '', notice: '',
  },
  reducers: {
    coursePageLoading(state) {
      state.loading = true
      state.loadError = ''
      state.enrollError = ''
      state.notice = ''
      state.course = null
      state.enrollment = null
    },
    coursePageLoaded(state, action) {
      Object.assign(state, action.payload, { loading: false })
    },
    coursePageFailed(state, action) {
      state.loading = false
      state.loadError = action.payload
    },
    enrollmentStarted(state) {
      state.enrolling = true
      state.enrollError = ''
      state.notice = ''
    },
    enrollmentCompleted(state, action) {
      state.enrolling = false
      state.enrollment = action.payload
      state.notice = action.payload.status === 'active' ? 'enrollmentSuccess' : 'paymentRequiredNotice'
    },
    enrollmentFailed(state, action) {
      state.enrolling = false
      state.enrollError = action.payload
    },
  },
})

export const {
  coursePageLoading, coursePageLoaded, coursePageFailed,
  enrollmentStarted, enrollmentCompleted, enrollmentFailed,
} = coursePageSlice.actions

export default coursePageSlice.reducer
