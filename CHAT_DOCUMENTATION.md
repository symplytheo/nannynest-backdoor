# Chat Feature Documentation 💬

## Overview

The NannyNest chat system provides real-time messaging between nannies and clients with both REST API and WebSocket support. Each booking automatically has an associated chat where both parties can communicate.

## Features ✨

### REST API Features

- ✅ Create/get chat for bookings
- ✅ Send text messages with optional media attachments
- ✅ Get chat history with pagination
- ✅ Mark messages as read
- ✅ View all user chats with unread counts
- ✅ Delete own messages
- ✅ Get chat by booking ID

### Real-time WebSocket Features

- ✅ Real-time message delivery
- ✅ Typing indicators
- ✅ Online/offline status
- ✅ Read receipts
- ✅ Message notifications
- ✅ Auto-reconnection support

## REST API Endpoints

### 1. Create or Get Chat

**POST** `/chat`

Creates a chat for a booking or returns existing one.

**Request:**

```json
{
  "bookingId": "123e4567-e89b-12d3-a456-426614174000"
}
```

**Response:**

```json
{
  "id": "chat-id",
  "bookingId": "booking-id",
  "participants": [
    {
      "userId": "client-id",
      "user": {
        "id": "client-id",
        "email": "client@example.com",
        "profile": {
          "firstName": "Jane",
          "lastName": "Doe"
        }
      }
    },
    {
      "userId": "nanny-id",
      "user": {
        "id": "nanny-id",
        "email": "nanny@example.com",
        "profile": {
          "firstName": "Mary",
          "lastName": "Smith"
        }
      }
    }
  ],
  "createdAt": "2025-12-20T09:00:00.000Z"
}
```

### 2. Send Message

**POST** `/chat/message`

Send a message in a chat.

**Request:**

```json
{
  "chatId": "chat-id",
  "content": "Hello! I will arrive at 9 AM tomorrow.",
  "mediaUrls": ["https://storage.example.com/images/photo1.jpg"]
}
```

**Response:**

```json
{
  "id": "msg-id",
  "chatId": "chat-id",
  "senderId": "user-id",
  "content": "Hello! I will arrive at 9 AM tomorrow.",
  "mediaUrls": ["https://storage.example.com/images/photo1.jpg"],
  "isRead": false,
  "createdAt": "2025-12-20T10:30:00.000Z",
  "sender": {
    "id": "user-id",
    "email": "user@example.com",
    "profile": {
      "firstName": "John",
      "lastName": "Smith"
    }
  }
}
```

### 3. Get User Chats

**GET** `/chat`

Get all chats for the authenticated user with last message and unread count.

**Response:**

```json
[
  {
    "id": "chat-id",
    "bookingId": "booking-id",
    "participants": [...],
    "lastMessage": {
      "id": "msg-id",
      "content": "See you tomorrow!",
      "createdAt": "2025-12-20T15:00:00.000Z",
      "sender": {
        "firstName": "Jane"
      }
    },
    "unreadCount": 3,
    "booking": {
      "id": "booking-id",
      "startTime": "2025-12-21T09:00:00.000Z",
      "status": "ACCEPTED"
    },
    "updatedAt": "2025-12-20T15:00:00.000Z"
  }
]
```

### 4. Get Chat Messages

**GET** `/chat/:chatId/messages?limit=50&cursor=msg-id`

Get messages in a chat with pagination.

**Query Parameters:**

- `limit` (optional): Number of messages to retrieve (default: 50)
- `cursor` (optional): Message ID for pagination

**Response:**

```json
[
  {
    "id": "msg-1",
    "chatId": "chat-id",
    "content": "Hello!",
    "mediaUrls": [],
    "isRead": true,
    "createdAt": "2025-12-20T10:00:00.000Z",
    "sender": {
      "id": "user-id",
      "email": "user@example.com",
      "profile": {
        "firstName": "Jane"
      }
    }
  },
  {
    "id": "msg-2",
    "chatId": "chat-id",
    "content": "Hi! Looking forward to working with you.",
    "mediaUrls": [],
    "isRead": true,
    "createdAt": "2025-12-20T10:05:00.000Z",
    "sender": {
      "id": "nanny-id",
      "profile": {
        "firstName": "Mary"
      }
    }
  }
]
```

### 5. Mark Messages as Read

**POST** `/chat/:chatId/read`

Mark all messages in a chat as read.

**Response:**

```json
{
  "message": "Messages marked as read"
}
```

### 6. Get Chat by Booking ID

**GET** `/chat/booking/:bookingId`

Get or create chat for a specific booking.

**Response:**

```json
{
  "id": "chat-id",
  "bookingId": "booking-id",
  "participants": [...]
}
```

### 7. Delete Message

**DELETE** `/chat/message/:messageId`

Delete a message (sender only).

**Response:**

```json
{
  "message": "Message deleted successfully"
}
```

## WebSocket Implementation 🔌

### Connection Setup

**Client Connection:**

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token',
  },
});

socket.on('connect', () => {
  console.log('Connected to chat server');
});
```

### WebSocket Events

#### Client → Server Events

**1. Join Chat**

```javascript
socket.emit('joinChat', {
  chatId: 'chat-id',
  userId: 'user-id',
});
```

**2. Leave Chat**

```javascript
socket.emit('leaveChat', {
  chatId: 'chat-id',
});
```

**3. Send Message**

```javascript
socket.emit('sendMessage', {
  chatId: 'chat-id',
  userId: 'user-id',
  content: 'Hello!',
  mediaUrls: [],
});
```

**4. Typing Indicator**

```javascript
// User started typing
socket.emit('typing', {
  chatId: 'chat-id',
  userId: 'user-id',
  isTyping: true,
});

// User stopped typing
socket.emit('typing', {
  chatId: 'chat-id',
  userId: 'user-id',
  isTyping: false,
});
```

**5. Mark as Read**

```javascript
socket.emit('markAsRead', {
  chatId: 'chat-id',
  userId: 'user-id',
});
```

#### Server → Client Events

**1. New Message**

```javascript
socket.on('newMessage', (message) => {
  console.log('New message:', message);
  // {
  //   id: 'msg-id',
  //   chatId: 'chat-id',
  //   content: 'Hello!',
  //   sender: {...},
  //   createdAt: '2025-12-20T10:30:00.000Z'
  // }
});
```

**2. Message Notification**

```javascript
socket.on('messageNotification', (data) => {
  console.log('New message notification:', data);
  // Show notification to user
  // {
  //   chatId: 'chat-id',
  //   message: {...}
  // }
});
```

**3. User Typing**

```javascript
socket.on('userTyping', (data) => {
  console.log('User typing:', data);
  // {
  //   chatId: 'chat-id',
  //   userId: 'user-id',
  //   isTyping: true
  // }
  // Show "User is typing..." indicator
});
```

**4. Messages Read**

```javascript
socket.on('messagesRead', (data) => {
  console.log('Messages read:', data);
  // {
  //   chatId: 'chat-id',
  //   userId: 'user-id',
  //   timestamp: '2025-12-20T10:35:00.000Z'
  // }
  // Update message read status in UI
});
```

**5. Joined Chat**

```javascript
socket.on('joinedChat', (data) => {
  console.log('Joined chat:', data);
  // { chatId: 'chat-id' }
});
```

**6. Error**

```javascript
socket.on('error', (error) => {
  console.error('Socket error:', error);
  // { message: 'Error description' }
});
```

## Frontend Implementation Example

### React Chat Component

```typescript
import { useEffect, useState } from 'react';
import io from 'socket.io-client';

interface Message {
  id: string;
  content: string;
  sender: {
    id: string;
    profile: {
      firstName: string;
    };
  };
  createdAt: string;
}

export function ChatComponent({ chatId, userId, token }) {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    // Connect to WebSocket
    const newSocket = io('http://localhost:3000', {
      auth: { token }
    });

    newSocket.on('connect', () => {
      // Join chat room
      newSocket.emit('joinChat', { chatId, userId });
    });

    // Listen for new messages
    newSocket.on('newMessage', (message) => {
      setMessages(prev => [...prev, message]);
    });

    // Listen for typing indicators
    newSocket.on('userTyping', (data) => {
      if (data.userId !== userId) {
        setIsTyping(data.isTyping);
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.emit('leaveChat', { chatId });
      newSocket.disconnect();
    };
  }, [chatId, userId, token]);

  const sendMessage = () => {
    if (!newMessage.trim() || !socket) return;

    socket.emit('sendMessage', {
      chatId,
      userId,
      content: newMessage,
      mediaUrls: []
    });

    setNewMessage('');
  };

  const handleTyping = (typing: boolean) => {
    if (socket) {
      socket.emit('typing', {
        chatId,
        userId,
        isTyping: typing
      });
    }
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map(msg => (
          <div key={msg.id} className="message">
            <strong>{msg.sender.profile.firstName}:</strong> {msg.content}
          </div>
        ))}
        {isTyping && <div className="typing">User is typing...</div>}
      </div>

      <input
        value={newMessage}
        onChange={(e) => setNewMessage(e.target.value)}
        onFocus={() => handleTyping(true)}
        onBlur={() => handleTyping(false)}
        placeholder="Type a message..."
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}
```

## Features Summary

### Chat Management

✅ **Auto-created per booking** - Each booking gets a dedicated chat
✅ **Two participants** - Client and Nanny
✅ **Persistent history** - All messages stored in database
✅ **Media support** - Send images and files

### Real-time Features

✅ **Instant delivery** - Messages arrive in real-time
✅ **Typing indicators** - See when someone is typing
✅ **Read receipts** - Know when messages are read
✅ **Online status** - Track user connection status
✅ **Notifications** - Push notifications for new messages

### Message Features

✅ **Text messages** - Standard text chat
✅ **Media attachments** - Images and files
✅ **Message deletion** - Delete your own messages
✅ **Message history** - Paginated message loading
✅ **Unread counts** - Track unread messages per chat

### Security

✅ **JWT Authentication** - Secure WebSocket connections
✅ **Access control** - Only participants can access chat
✅ **Validation** - Input validation on all operations

## Database Schema

### Chat Table

- `id` - Chat identifier
- `bookingId` - Associated booking (unique)
- `createdAt` - Chat creation time
- `updatedAt` - Last message time

### ChatParticipant Table

- `id` - Participant identifier
- `chatId` - Associated chat
- `userId` - User identifier
- `joinedAt` - When user joined
- `lastReadAt` - Last time user read messages

### Message Table

- `id` - Message identifier
- `chatId` - Associated chat
- `senderId` - User who sent message
- `content` - Message text
- `mediaUrls` - Array of media URLs
- `isRead` - Read status
- `readAt` - When message was read
- `createdAt` - Message timestamp

## Best Practices

### Frontend

1. **Reconnection** - Handle socket disconnection and reconnection
2. **Optimistic UI** - Show messages immediately, update on confirmation
3. **Pagination** - Load messages in chunks for performance
4. **Typing Debounce** - Debounce typing indicator to reduce events
5. **Error Handling** - Handle socket errors gracefully

### Backend

1. **Room Management** - Use Socket.IO rooms for efficient broadcasting
2. **Authentication** - Verify JWT on connection
3. **Rate Limiting** - Prevent message spam
4. **Message Validation** - Validate content and media URLs
5. **Cleanup** - Remove socket connections on disconnect

## Testing

### Test WebSocket with JavaScript

```javascript
const socket = io('http://localhost:3000', {
  auth: { token: 'your-jwt-token' },
});

socket.on('connect', () => {
  console.log('Connected!');

  // Join chat
  socket.emit('joinChat', {
    chatId: 'test-chat-id',
    userId: 'test-user-id',
  });

  // Send message
  socket.emit('sendMessage', {
    chatId: 'test-chat-id',
    userId: 'test-user-id',
    content: 'Test message',
  });
});

socket.on('newMessage', (msg) => {
  console.log('Received:', msg);
});
```

## Next Steps

### Production Ready

- [ ] Add message templates for common responses
- [ ] Implement message search
- [ ] Add emoji support
- [ ] File upload integration
- [ ] Voice message support
- [ ] Message reactions
- [ ] Block/report users
- [ ] Chat export functionality

The chat system is fully functional and ready for integration! 🚀
