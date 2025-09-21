import { createSlice } from '@reduxjs/toolkit';

// --- FEATURE: SAVE CHAT HISTORY ---
const loadStateFromLocalStorage = () => {
  try {
    const serializedState = localStorage.getItem('chatState');
    if (!serializedState) return undefined;
    return JSON.parse(serializedState);
  } catch (err) {
    console.error("Could not load chat state from localStorage", err);
    return undefined;
  }
};

// Save state to localStorage whenever it changes
const saveStateToLocalStorage = (state) => {
  try {
    const serializedState = JSON.stringify(state);
    localStorage.setItem('chatState', serializedState);
  } catch (err) {
    console.error("Could not save chat state to localStorage", err);
  }
};

const defaultInitialState = {
  conversations: [],
  messages: {},
  activeConversation: null,
};

const initialState = loadStateFromLocalStorage() || defaultInitialState;

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    startNewConversation: {
      reducer: (state, action) => {
        const newConversation = action.payload;
        state.conversations.unshift(newConversation);
        state.messages[newConversation.id] = [];
        state.activeConversation = newConversation.id;

        saveStateToLocalStorage(state); // persist
      },
      prepare: () => {
        const newId = `convo_${Date.now()}`;
        return {
          payload: {
            id: newId,
            name: `New Chat ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            avatar: 'NC',
            lastMessage: '...',
            time: 'Just now',
            unread: 0,
          }
        };
      }
    },
    setActiveConversation: (state, action) => {
      const conversationId = action.payload;
      state.activeConversation = conversationId;

      const conversation = state.conversations.find(c => c.id === conversationId);
      if (conversation) conversation.unread = 0;

      saveStateToLocalStorage(state);
    },
    addMessage: (state, action) => {
      const { conversationId, message } = action.payload;
      if (!state.messages[conversationId]) state.messages[conversationId] = [];
      state.messages[conversationId].push(message);

      const conversation = state.conversations.find(c => c.id === conversationId);
      if (conversation) {
        conversation.lastMessage = message.text;
        conversation.time = message.time;
      }

      saveStateToLocalStorage(state); // persist every message
    },
    deleteConversation: (state, action) => {
      const conversationIdToDelete = action.payload;
      state.conversations = state.conversations.filter(c => c.id !== conversationIdToDelete);
      delete state.messages[conversationIdToDelete];
      if (state.activeConversation === conversationIdToDelete) state.activeConversation = null;

      saveStateToLocalStorage(state);
    },
  },
});

export const { startNewConversation, setActiveConversation, addMessage, deleteConversation } = chatSlice.actions;
export default chatSlice.reducer;
