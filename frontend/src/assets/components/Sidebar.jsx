import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { startNewConversation, deleteConversation, setActiveConversation } from '../redux/chatSlice';

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { conversations, activeConversation } = useSelector(state => state.chat);

  const [width, setWidth] = useState(300);
  const [isDragging, setIsDragging] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false); // State for collapse toggle

  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (isDragging) {
      const newWidth = e.clientX;
      if (newWidth >= 240 && newWidth <= 500) {
        setWidth(newWidth);
      }
    }
  }, [isDragging]);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleDeleteConversation = (e, id) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this chat?')) {
      dispatch(deleteConversation(id));
      if (activeConversation === id) {
        navigate('/chat');
      }
    }
  };

  const handleNewChat = () => {
    const newConvoAction = dispatch(startNewConversation());
    const newId = newConvoAction.payload.id;
    navigate(`/chat/${newId}`);
  };

  const toggleCollapse = () => {
    setIsCollapsed(prevState => {
      if (!prevState) { // If we are about to collapse
        // No width change needed, class will handle it
      } else { // If we are about to expand
        setWidth(300); // Reset to default width
      }
      return !prevState;
    });
  };

  return (
    <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`} style={!isCollapsed ? { width: `${width}px` } : {}}>
      <div className="sidebar-header">
        <h2>Conversations</h2>
        {/* --- FEATURE: COLLAPSE BUTTON --- */}
        <button className="sidebar-toggle-button" onClick={toggleCollapse} title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}>
          <i className={`fas ${isCollapsed ? 'fa-chevron-right' : 'fa-chevron-left'}`}></i>
        </button>
      </div>
      <button className="new-chat-button" onClick={handleNewChat}>
        <i className="fas fa-plus"></i>
        <span>New Chat</span>
      </button>
      <div className="conversation-list">
        {conversations.length > 0 ? (
          conversations.map(convo => (
            <div 
              key={convo.id}
              className={`conversation-item ${activeConversation === convo.id ? 'active' : ''}`}
              onClick={() => navigate(`/chat/${convo.id}`)}
            >
              <div className="avatar">{convo.name.charAt(0)}</div>
              <div className="conversation-info">
                <div className="conversation-name">{convo.name}</div>
                <div className="conversation-preview">{convo.lastMessage}</div>
              </div>
              <div className="conversation-meta">
                <div className="conversation-time">{convo.time}</div>
                {convo.unread > 0 && <div className="unread-count">{convo.unread}</div>}
              </div>
              <div className="conversation-actions">
                <button 
                  className="action-btn" 
                  onClick={(e) => handleDeleteConversation(e, convo.id)} 
                  title="Delete Chat"
                >
                  <i className="fas fa-trash-alt"></i>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-conversations"><p>No conversations yet.</p></div>
        )}
      </div>
      {!isCollapsed && (
        <div 
          className={`sidebar-resizer ${isDragging ? 'is-dragging' : ''}`} 
          onMouseDown={handleMouseDown}
        />
      )}
    </div>
  );
};

export default Sidebar;