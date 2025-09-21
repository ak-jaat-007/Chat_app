# AI Chat Application

A **React-based real-time chat application** with authentication, Redux state management, credits system, and AI assistant responses. The app allows users to sign up, sign in, and chat with an AI assistant in a friendly and interactive way.  

> **Note:** Current chat functionality is partially real-time; future work includes full multi-user real-time chat using Socket.io.

---

## Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Usage](#usage)
- [Future Work](#future-work)
- [License](#license)

---

## Features
- **Authentication Flow**
  - Sign-Up and Sign-In with username and password
  - Backend API integration with JWT-based authentication
- **Chat Interface**
  - Chat with AI assistant
  - Left-panel chat list layout
  - Credits counter at the top-right
  - Notification icon with expandable panel
- **State Management**
  - Redux Toolkit to manage chat and authentication state
- **Responsive UI**
  - Matches reference Figma design
  - Works on desktop and mobile devices
- **Enhanced Textarea**
  - Auto-growing textarea for chat input
  - Press `Shift+Enter` for new lines
- **Auto-Scroll Messages**
  - Messages scroll to bottom automatically

---

## Tech Stack
- **Frontend:** React, Redux Toolkit, React Router, Socket.io-client, TailwindCSS (optional)
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, Socket.io
- **Deployment:** Vercel / Netlify (frontend), Railway / Render (backend)

---

## Getting Started

### Prerequisites
- Node.js >= 18
- npm or yarn
- MongoDB (local or cloud instance)

---

### Backend Setup
```bash
cd backend
npm install
node index.js

### Frontend Setup
1. Navigate to the frontend folder:
    cd frontend
2. Install dependencies:
    npm install
3. Start the frontend React app:
    npm run dev

# The app runs on http://localhost:5173

### Project Structure

frontend/
 ├─ src/
 │  ├─ components/       # React components (Chat, Notifications, WelcomeScreen)
 │  ├─ redux/            # Redux slices & store
 │  ├─ pages/            # SignIn, SignUp, ChatPage
 │  └─ App.jsx

backend/
 ├─ routes/              # Authentication routes
 ├─ models/              # MongoDB models
 └─ index.js             # Express + Socket.io server

# Usage

Open the frontend app in your browser.

Sign up or log in with an existing account.

Chat with the AI assistant:

Credits are deducted per message.

AI responds automatically after a delay.

Use the notification icon to see notifications.

Select online friends from the dropdown to send messages (future multi-user chat support).

## Future Work

Full real-time chat between multiple users using Socket.io

Display online/offline status of friends

Persist chat history in MongoDB

Add typing indicators and message read receipts

Support group chats

Enhance AI responses with context-aware conversations