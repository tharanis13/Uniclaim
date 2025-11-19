import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { chatService } from '../services/chatService';
import { claimService } from '../services/claimService';

const Chat = () => {
  const { claimId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (claimId && user) {
      loadChatData();
      setupSocket();
    }

    return () => {
      if (socketRef.current) {
        chatService.removeListeners();
        chatService.leaveClaimRoom(claimId);
      }
    };
  }, [claimId, user]);

  const loadChatData = async () => {
    try {
      setLoading(true);
      
      const claims = await claimService.getMyClaims();
      const currentClaim = claims.find(c => c._id === claimId);
      
      if (!currentClaim) {
        setError('Claim not found or access denied');
        return;
      }

      if (!currentClaim.chatEnabled) {
        setError('Chat is not enabled for this claim. Please wait for admin verification.');
        return;
      }

      setClaim(currentClaim);

      const messagesData = await chatService.getMessages(claimId);
      setMessages(messagesData);
    } catch (error) {
      console.error('Failed to load chat:', error);
      setError('Failed to load chat. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const setupSocket = () => {
    const socket = chatService.connect();
    socketRef.current = socket;

    chatService.joinClaimRoom(claimId);

    chatService.onMessageReceived((message) => {
      setMessages(prev => [...prev, message]);
    });

    chatService.onMessageError((error) => {
      console.error('Socket error:', error);
      setError('Failed to send message. Please try again.');
    });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() || sending) return;

    const tempMessage = {
      _id: Date.now().toString(),
      message: newMessage,
      sender: {
        _id: user._id,
        name: user.name,
        email: user.email
      },
      createdAt: new Date(),
      isSending: true
    };

    try {
      setSending(true);
      
      setMessages(prev => [...prev, tempMessage]);
      setNewMessage('');

      chatService.sendMessageSocket(claimId, {
        message: newMessage,
        sender: user._id
      });

      await chatService.sendMessage(claimId, newMessage);

      setMessages(prev => 
        prev.map(msg => 
          msg._id === tempMessage._id 
            ? { ...msg, isSending: false }
            : msg
        )
      );

    } catch (error) {
      console.error('Failed to send message:', error);
      setError('Failed to send message. Please try again.');
      
      setMessages(prev => prev.filter(msg => msg._id !== tempMessage._id));
    } finally {
      setSending(false);
    }
  };

  const getOtherUser = () => {
    if (!claim) return null;
    
    if (user._id === claim.finder?._id) {
      return claim.owner;
    } else {
      return claim.finder;
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  // Group messages by date
  const groupMessagesByDate = () => {
    const groups = {};
    messages.forEach(message => {
      const date = formatDate(message.createdAt);
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
    });
    return groups;
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p style={styles.loadingText}>Loading conversation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.errorContainer}>
          <div style={styles.errorIcon}>⚠️</div>
          <h3 style={styles.errorTitle}>Chat Unavailable</h3>
          <p style={styles.errorMessage}>{error}</p>
          <Link to="/my-claims" style={styles.backButton}>← Back to My Claims</Link>
        </div>
      </div>
    );
  }

  const otherUser = getOtherUser();
  const messageGroups = groupMessagesByDate();

  return (
    <div style={styles.container}>
      {/* Chat Header */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <Link to="/my-claims" style={styles.backButton}>
            <svg style={styles.backIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </Link>
          
          <div style={styles.chatInfo}>
            <div style={styles.avatar}>
              {otherUser?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 style={styles.chatTitle}>{otherUser?.name}</h2>
              <p style={styles.chatSubtitle}>
                Regarding: <strong>{claim?.post?.title}</strong>
              </p>
            </div>
          </div>

          <div style={styles.userInfo}>
            <span style={styles.userBadge}>You: {user.name}</span>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div style={styles.messagesContainer}>
        {messages.length === 0 ? (
          <div style={styles.emptyChat}>
            <div style={styles.emptyIcon}>💬</div>
            <h3 style={styles.emptyTitle}>No messages yet</h3>
            <p style={styles.emptySubtitle}>Start the conversation by sending a message!</p>
          </div>
        ) : (
          <div style={styles.messagesList}>
            {Object.entries(messageGroups).map(([date, dateMessages]) => (
              <div key={date}>
                <div style={styles.dateDivider}>
                  <span style={styles.dateText}>{date}</span>
                </div>
                {dateMessages.map((message) => (
                  <div
                    key={message._id}
                    style={{
                      ...styles.messageWrapper,
                      ...(message.sender?._id === user._id ? styles.myMessageWrapper : styles.theirMessageWrapper)
                    }}
                  >
                    <div style={styles.messageContent}>
                      {message.sender?._id !== user._id && (
                        <div style={styles.senderName}>
                          {message.sender?.name}
                        </div>
                      )}
                      <div style={{
                        ...styles.messageBubble,
                        ...(message.sender?._id === user._id ? styles.myMessageBubble : styles.theirMessageBubble),
                        ...(message.isSending ? styles.sendingMessage : {})
                      }}>
                        <div style={styles.messageText}>{message.message}</div>
                        {message.isSending && (
                          <div style={styles.sendingIndicator}>
                            <div style={styles.sendingDot}></div>
                            <div style={styles.sendingDot}></div>
                            <div style={styles.sendingDot}></div>
                          </div>
                        )}
                      </div>
                      <div style={styles.messageTime}>
                        {formatTime(message.createdAt)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Message Input */}
      <div style={styles.inputSection}>
        <form onSubmit={handleSendMessage} style={styles.inputForm}>
          <div style={styles.inputWrapper}>
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              disabled={sending}
              style={styles.messageInput}
              maxLength="1000"
            />
            <button 
              type="submit" 
              disabled={!newMessage.trim() || sending}
              style={{
                ...styles.sendButton,
                ...(!newMessage.trim() || sending ? styles.sendButtonDisabled : {})
              }}
            >
              <svg style={styles.sendIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </form>

        {/* Security Notice */}
        <div style={styles.notice}>
          <svg style={styles.lockIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <span style={styles.noticeText}>
            This chat is end-to-end encrypted and only accessible to verified parties.
          </span>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    maxWidth: '900px',
    margin: '0 auto',
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--text-primary)',
  },
  header: {
    backgroundColor: 'var(--bg-primary)',
    borderBottom: '1px solid var(--border-color)',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  headerContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 1.5rem',
    gap: '1rem',
  },
  backButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: 'var(--text-primary)',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: '500',
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    transition: 'all 0.2s ease',
    border: '1px solid var(--border-color)',
  },
  backIcon: {
    width: '16px',
    height: '16px',
  },
  chatInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    flex: 1,
    justifyContent: 'center',
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    fontSize: '1rem',
  },
  chatTitle: {
    margin: 0,
    fontSize: '1.25rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
  chatSubtitle: {
    margin: 0,
    fontSize: '0.875rem',
    color: 'var(--text-secondary)',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
  },
  userBadge: {
    fontSize: '0.875rem',
    color: 'var(--text-secondary)',
    padding: '0.5rem 1rem',
    backgroundColor: 'var(--bg-secondary)',
    borderRadius: '20px',
    fontWeight: '500',
  },
  messagesContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '1rem',
    backgroundColor: 'var(--bg-secondary)',
  },
  messagesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  dateDivider: {
    display: 'flex',
    justifyContent: 'center',
    margin: '1.5rem 0',
  },
  dateText: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    backgroundColor: 'var(--bg-primary)',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontWeight: '500',
  },
  messageWrapper: {
    display: 'flex',
    marginBottom: '0.75rem',
  },
  myMessageWrapper: {
    justifyContent: 'flex-end',
  },
  theirMessageWrapper: {
    justifyContent: 'flex-start',
  },
  messageContent: {
    maxWidth: '70%',
  },
  senderName: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    marginBottom: '0.25rem',
    marginLeft: '0.75rem',
    fontWeight: '500',
  },
  messageBubble: {
    padding: '0.75rem 1rem',
    borderRadius: '18px',
    wordWrap: 'break-word',
    position: 'relative',
    transition: 'all 0.2s ease',
  },
  myMessageBubble: {
    backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    borderBottomRightRadius: '4px',
  },
  theirMessageBubble: {
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-color)',
    borderBottomLeftRadius: '4px',
  },
  sendingMessage: {
    opacity: 0.7,
  },
  messageText: {
    lineHeight: '1.4',
  },
  messageTime: {
    fontSize: '0.7rem',
    color: 'var(--text-secondary)',
    marginTop: '0.25rem',
    textAlign: 'inherit',
    padding: '0 0.25rem',
  },
  sendingIndicator: {
    display: 'flex',
    gap: '2px',
    marginTop: '0.5rem',
    justifyContent: 'center',
  },
  sendingDot: {
    width: '4px',
    height: '4px',
    borderRadius: '50%',
    backgroundColor: 'currentColor',
    opacity: 0.6,
    animation: 'pulse 1.5s ease-in-out infinite',
  },
  emptyChat: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    textAlign: 'center',
    color: 'var(--text-secondary)',
  },
  emptyIcon: {
    fontSize: '3rem',
    marginBottom: '1rem',
    opacity: 0.5,
  },
  emptyTitle: {
    fontSize: '1.25rem',
    fontWeight: '600',
    margin: '0 0 0.5rem 0',
    color: 'var(--text-primary)',
  },
  emptySubtitle: {
    fontSize: '0.9rem',
    margin: 0,
    opacity: 0.7,
  },
  inputSection: {
    backgroundColor: 'var(--bg-primary)',
    borderTop: '1px solid var(--border-color)',
    padding: '1rem 1.5rem',
  },
  inputForm: {
    marginBottom: '0.75rem',
  },
  inputWrapper: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'center',
  },
  messageInput: {
    flex: 1,
    padding: '0.875rem 1.25rem',
    border: '1px solid var(--border-color)',
    borderRadius: '24px',
    fontSize: '0.95rem',
    outline: 'none',
    backgroundColor: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    transition: 'all 0.2s ease',
  },
  sendButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '44px',
    height: '44px',
    backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  sendButtonDisabled: {
    backgroundColor: 'var(--border-color)',
    cursor: 'not-allowed',
    opacity: 0.5,
  },
  sendIcon: {
    width: '18px',
    height: '18px',
  },
  notice: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    opacity: 0.7,
  },
  lockIcon: {
    width: '12px',
    height: '12px',
  },
  noticeText: {
    fontSize: '0.75rem',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    gap: '1rem',
  },
  spinner: {
    width: '32px',
    height: '32px',
    border: '3px solid var(--border-color)',
    borderTop: '3px solid #667eea',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    color: 'var(--text-secondary)',
    fontSize: '1rem',
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    textAlign: 'center',
    padding: '2rem',
  },
  errorIcon: {
    fontSize: '3rem',
    marginBottom: '1rem',
  },
  errorTitle: {
    fontSize: '1.5rem',
    fontWeight: '600',
    margin: '0 0 1rem 0',
    color: 'var(--text-primary)',
  },
  errorMessage: {
    fontSize: '1rem',
    color: 'var(--text-secondary)',
    margin: '0 0 2rem 0',
    lineHeight: '1.5',
  },
};

// Add CSS animations
const animationStyles = `
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

.message-bubble:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.send-button:hover:not(:disabled) {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.back-button:hover {
  background-color: var(--hover-bg);
}
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = animationStyles;
  document.head.appendChild(styleSheet);
}

export default Chat;