import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private userSockets: Map<string, string[]> = new Map();

  constructor(
    private chatService: ChatService,
    private jwtService: JwtService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      // Extract token from handshake
      const token =
        client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];

      if (!token) {
        client.disconnect();
        return;
      }

      // Verify JWT token
      const payload = this.jwtService.verify(token);
      const userId = payload.userId;

      // Store socket connection
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, []);
      }
      const sockets = this.userSockets.get(userId);
      if (sockets) {
        sockets.push(client.id);
      }

      // Join user to their own room
      client.join(`user:${userId}`);

      console.log(`Client connected: ${client.id}, User: ${userId}`);
    } catch (error) {
      console.error('Connection error:', error);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    // Remove socket from user mapping
    for (const [userId, sockets] of this.userSockets.entries()) {
      const index = sockets.indexOf(client.id);
      if (index !== -1) {
        sockets.splice(index, 1);
        if (sockets.length === 0) {
          this.userSockets.delete(userId);
        }
        console.log(`Client disconnected: ${client.id}, User: ${userId}`);
        break;
      }
    }
  }

  @SubscribeMessage('joinChat')
  async handleJoinChat(
    @MessageBody() data: { chatId: string; userId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { chatId } = data;
    client.join(`chat:${chatId}`);
    return { event: 'joinedChat', data: { chatId } };
  }

  @SubscribeMessage('leaveChat')
  async handleLeaveChat(
    @MessageBody() data: { chatId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { chatId } = data;
    client.leave(`chat:${chatId}`);
    return { event: 'leftChat', data: { chatId } };
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    @MessageBody() data: { chatId: string; userId: string; content: string; mediaUrls?: string[] },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const { userId, chatId, content, mediaUrls } = data;

      // Send message through service
      const message = await this.chatService.sendMessage(userId, {
        chatId,
        content,
        mediaUrls,
      });

      // Broadcast message to all users in the chat room
      this.server.to(`chat:${chatId}`).emit('newMessage', message);

      // Send notification to other participants
      const chat = await this.chatService['prisma'].chat.findUnique({
        where: { id: chatId },
        include: { participants: true },
      });

      if (chat) {
        const otherParticipants = chat.participants
          .filter((p) => p.userId !== userId)
          .map((p) => p.userId);

        otherParticipants.forEach((participantId) => {
          this.server.to(`user:${participantId}`).emit('messageNotification', {
            chatId,
            message,
          });
        });
      }

      return { event: 'messageSent', data: message };
    } catch (error) {
      return { event: 'error', data: { message: error.message } };
    }
  }

  @SubscribeMessage('typing')
  async handleTyping(
    @MessageBody() data: { chatId: string; userId: string; isTyping: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    const { chatId, userId, isTyping } = data;

    // Broadcast typing indicator to other users in chat
    client.to(`chat:${chatId}`).emit('userTyping', {
      chatId,
      userId,
      isTyping,
    });
  }

  @SubscribeMessage('markAsRead')
  async handleMarkAsRead(
    @MessageBody() data: { chatId: string; userId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const { chatId, userId } = data;
      await this.chatService.markMessagesAsRead(userId, chatId);

      // Notify other participants that messages were read
      this.server.to(`chat:${chatId}`).emit('messagesRead', {
        chatId,
        userId,
        timestamp: new Date(),
      });

      return { event: 'markedAsRead', data: { chatId } };
    } catch (error) {
      return { event: 'error', data: { message: error.message } };
    }
  }

  // Helper method to send notifications to specific users
  sendNotificationToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }
}
