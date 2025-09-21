import { createSlice } from '@reduxjs/toolkit';

// Function to get the initial theme from localStorage or system preference
const getInitialTheme = () => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) return savedTheme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const userSlice = createSlice({
  name: 'user',
  initialState: {
    user: { name: 'Aman Kalirammna', email: 'aman@example.com' },
    accessToken: 'mock-token',
    credits: 150,
    theme: getInitialTheme(),
  },
  reducers: {
    signInSuccess: (state, action) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.credits = action.payload.user.credits;
    },
    signOut: (state) => {
      state.user = null;
      state.accessToken = null;
    },
    setUserDetails: (state, action) => {
      if (state.user) {
        state.user.name = action.payload.name;
        state.user.email = action.payload.email;
      }
    },
    deleteAccount: (state) => {
      state.user = null;
      state.accessToken = null;
      state.credits = 0;
    },
    addCredits: (state, action) => {
      state.credits += action.payload;
    },
    deductCredits: (state, action) => {
      state.credits -= action.payload;
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', state.theme);
    },
  },
});

export const { 
  signInSuccess, 
  signOut, 
  setUserDetails, 
  deleteAccount, 
  addCredits, 
  deductCredits,
  toggleTheme
} = userSlice.actions;

export default userSlice.reducer;
