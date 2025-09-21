import { configureStore } from '@reduxjs/toolkit';
import chatReducer from './chatSlice';
import notificationReducer from './notificationSlice';
import authReducer from './authSlice'; // The only slice for auth/user/theme

const localStorageMiddleware = store => next => action => {
  const result = next(action);
  if (action.type?.startsWith('chat/')) {
    const chatState = store.getState().chat;
    localStorage.setItem('chatState', JSON.stringify(chatState));
  }
  return result;
};

export const store = configureStore({
  reducer: {
    auth: authReducer,
    chat: chatReducer,
    notifications: notificationReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(localStorageMiddleware),
});

export default store;