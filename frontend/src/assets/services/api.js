// Mock API calls for authentication with validation
export const mockAuthAPI = {
  login: (username, password, users) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = users.find(u => u.username === username && u.password === password)
        if (user) {
          resolve({ id: user.id, username: user.username, name: user.name })
        } else {
          reject(new Error('Invalid credentials. Please check your username and password.'))
        }
      }, 1000)
    })
  },
  register: (username, password, name) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Check if username is valid email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(username)) {
          reject(new Error('Please enter a valid email address.'))
          return
        }
        
        // Check if password meets criteria
        if (password.length < 8) {
          reject(new Error('Password must be at least 8 characters long.'))
          return
        }
        
        if (!/[A-Z]/.test(password)) {
          reject(new Error('Password must contain at least one uppercase letter.'))
          return
        }
        
        if (!/[a-z]/.test(password)) {
          reject(new Error('Password must contain at least one lowercase letter.'))
          return
        }
        
        if (!/\d/.test(password)) {
          reject(new Error('Password must contain at least one number.'))
          return
        }
        
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
          reject(new Error('Password must contain at least one special character.'))
          return
        }
        
        resolve({ 
          id: Date.now(), 
          username, 
          password, 
          name: name || username.split('@')[0] 
        })
      }, 1000)
    })
  }
}

// Auth Actions
export const loginUser = (username, password) => async (dispatch, getState) => {
  try {
    dispatch({ type: 'auth/loginStart' })
    const users = getState().auth.users
    const user = await mockAuthAPI.login(username, password, users)
    dispatch({ type: 'auth/loginSuccess', payload: user })
    dispatch({ 
      type: 'notifications/addNotification', 
      payload: { 
        id: Date.now(), 
        text: `Welcome back, ${user.name}!`, 
        time: 'Just now' 
      } 
    })
  } catch (error) {
    dispatch({ type: 'auth/loginFailure', payload: error.message })
  }
}

export const registerUser = (username, password, name) => async (dispatch, getState) => {
  try {
    dispatch({ type: 'auth/registerStart' })
    const users = getState().auth.users
    
    // Check if user already exists
    if (users.find(u => u.username === username)) {
      dispatch({ type: 'auth/registerFailure', payload: 'User with this email already exists.' })
      return
    }
    
    const user = await mockAuthAPI.register(username, password, name)
    dispatch({ type: 'auth/registerSuccess', payload: user })
    dispatch({ 
      type: 'notifications/addNotification', 
      payload: { 
        id: Date.now(), 
        text: `Welcome to SecureChat, ${user.name}!`, 
        time: 'Just now' 
      } 
    })
  } catch (error) {
    dispatch({ type: 'auth/registerFailure', payload: error.message })
  }
}