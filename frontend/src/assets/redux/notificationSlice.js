import { createSlice } from '@reduxjs/toolkit'

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    notifications: [
      { id: 1, text: 'You received a new message from John', time: '10:30 AM' },
      { id: 2, text: 'Your credit balance is low', time: 'Yesterday' },
      { id: 3, text: 'Sarah accepted your connection request', time: '12/15/2023' }
    ],
    isPanelOpen: false
  },
  reducers: {
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload)
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload)
    },
    clearNotifications: (state) => {
      state.notifications = []
    },
    togglePanel: (state) => {
      state.isPanelOpen = !state.isPanelOpen
    },
    closePanel: (state) => {
      state.isPanelOpen = false
    },
    markAsRead: (state, action) => {
      state.notifications = state.notifications.map(n =>
        n.id === action.payload ? { ...n, read: true } : n
      )
    }
  }
})

export const {
  addNotification,
  removeNotification,
  clearNotifications,
  togglePanel,
  closePanel,
  markAsRead
} = notificationSlice.actions

export default notificationSlice.reducer
