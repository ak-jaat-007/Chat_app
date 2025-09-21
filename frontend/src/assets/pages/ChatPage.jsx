import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import { addMessage, setActiveConversation, startNewConversation } from '../redux/chatSlice';
import { deductCredits } from '../redux/userSlice';

// Initialize socket
const socket = io('http://localhost:5000', {
  transports: ['websocket', 'polling']
});


// Predefined AI responses
const aiResponses = [
  "Interesting! Can you tell me more?",
  "I see. What do you think about that?",
  "That's a great point!",
  "Hmm, I hadn't thought of it that way.",
  "Can you explain it in a different way?",
  "Absolutely! I agree with you.",
  "Let's dive deeper into that topic.",
  "Wow, that's really insightful.",
  "I understand your perspective.",
  "Could you give me an example?"
];

const WelcomeScreen = ({ onTopicSelect }) => {
  const suggestedTopics = [
    "Explain quantum computing in simple terms",
    "Write a Python function to sort a list",
    "What are the benefits of meditation?",
    "Help me plan a weekend trip to Paris"
  ];
  return (
    <div className="welcome-container">
      <div className="welcome-icon"><i className="fas fa-sparkles"></i></div>
      <h2>Welcome to AI Chat</h2>
      <p>Start a conversation with our AI assistant. Ask questions, get help with tasks, or explore ideas together.</p>
      <div className="suggested-topics-grid">
        {suggestedTopics.map((topic, index) => (
          <div key={index} className="topic-card" onClick={() => onTopicSelect(topic)}>
            <i className="fas fa-comment-alt"></i>
            <span>{topic}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const ChatPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { conversationId } = useParams();

  const [messageText, setMessageText] = useState('');
  const [selectedFriend, setSelectedFriend] = useState('');
  const [onlineFriends, setOnlineFriends] = useState([]);

  const { activeConversation, conversations, messages } = useSelector(state => state.chat);
  const { credits, user } = useSelector(state => state.auth);

  const currentConversation = conversations.find(c => c.id === activeConversation);
  const currentMessages = messages[activeConversation] || [];

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Sync URL param -> Redux activeConversation
  useEffect(() => {
    if (conversationId) {
      const idToSet = conversationId.startsWith('convo_') ? conversationId : Number(conversationId);
      dispatch(setActiveConversation(idToSet));
    } else {
      dispatch(setActiveConversation(null));
    }
  }, [conversationId, dispatch]);

  // Join socket with user info
  useEffect(() => {
    if (user?.id) {
      socket.emit('join', { userId: user.id, name: user.name || `User ${user.id}` });
    }
  }, [user?.id]);

  // Listen for messages and online users
  useEffect(() => {
    socket.on('receiveMessage', ({ conversationId, message }) => {
      dispatch(addMessage({ conversationId, message }));
    });

    socket.on('onlineUsers', (users) => {
      // users is an object: { userId: { socketId, name } }
      const others = Object.entries(users)
        .filter(([id]) => Number(id) !== user?.id)
        .map(([id, info]) => ({ id, name: info.name || `User ${id}` }));
      setOnlineFriends(others);
      if (!selectedFriend && others.length > 0) setSelectedFriend(others[0].id);
    });

    return () => {
      socket.off('receiveMessage');
      socket.off('onlineUsers');
    };
  }, [dispatch, selectedFriend, user?.id]);

  // Auto-scroll messages
  useEffect(() => {
    const timeout = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
    return () => clearTimeout(timeout);
  }, [currentMessages]);

  // Auto-grow textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const maxHeight = 150;
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, maxHeight)}px`;
    }
  }, [messageText]);

  const handleSendMessage = (text = null) => {
    const messageToSend = text || messageText;
    if (!messageToSend.trim() || credits <= 0) return;

    let convoId = activeConversation;
    if (!convoId) {
      const newConvoAction = dispatch(startNewConversation());
      convoId = newConvoAction.payload.id;
      navigate(`/chat/${convoId}`);
    }

    const newMessage = {
      id: Date.now(),
      text: messageToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sender: 'me'
    };

    dispatch(addMessage({ conversationId: convoId, message: newMessage }));
    dispatch(deductCredits(1));
    if (!text) setMessageText('');

    if (selectedFriend) {
      socket.emit('sendMessage', {
        conversationId: convoId,
        message: newMessage,
        receiverId: selectedFriend,
      });
    }

    // AI response for current user
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * aiResponses.length);
      const responseMessage = {
        id: Date.now() + 1,
        text: aiResponses[randomIndex],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sender: 'other'
      };
      dispatch(addMessage({ conversationId: convoId, message: responseMessage }));
    }, 1500);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="chat-area">
      {/* Online friends dropdown */}
      <div style={{ padding: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <label>Chat with friend:</label>
        <select
          value={selectedFriend}
          onChange={(e) => setSelectedFriend(e.target.value)}
          style={{ padding: '5px' }}
        >
          {onlineFriends.length > 0 ? (
            onlineFriends.map(user => <option key={user.id} value={user.id}>{user.name}</option>)
          ) : (
            <option disabled>No friends online</option>
          )}
        </select>
      </div>

      {activeConversation && currentConversation ? (
        <>
          <div className="chat-header">
            <div className="chat-user">
              <div className="avatar">{currentConversation.name?.charAt(0) || "A"}</div>
              <span>{currentConversation.name || "New Conversation"}</span>
              <span className="user-status"></span>
            </div>
            <div className="chat-actions">
              <button><i className="fas fa-phone"></i></button>
              <button><i className="fas fa-video"></i></button>
              <button><i className="fas fa-ellipsis-v"></i></button>
            </div>
          </div>

          <div className="messages-container">
            {currentMessages.map(message => (
              <div key={message.id} className={`message ${message.sender === 'me' ? 'sent' : 'received'}`}>
                <div>{message.text}</div>
                <div className="message-time">{message.time}</div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </>
      ) : (
        <WelcomeScreen onTopicSelect={handleSendMessage} />
      )}

      <div className="message-input-container">
        <div className="message-input">
          <textarea
            ref={textareaRef}
            placeholder="Ask me anything..."
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            maxLength={2000}
          />
          <button
            className="send-btn"
            onClick={() => handleSendMessage()}
            disabled={!messageText.trim() || credits <= 0}
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
        <div className="message-instructions">
          <span>{messageText.length} / 2000</span>
          <span style={{ marginLeft: 'auto' }}>Press Shift+Enter for a new line</span>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
