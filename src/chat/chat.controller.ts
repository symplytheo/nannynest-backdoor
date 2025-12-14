import { Controller, Get, Post, Body, Param, Delete, UseGuards, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { SendMessageDto, CreateChatDto } from './dto/chat.dto';

@ApiTags('Chat')
@ApiBearerAuth('JWT-auth')
@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  @ApiOperation({ summary: 'Create or get chat for a booking' })
  @ApiResponse({
    status: 201,
    description: 'Chat created or retrieved',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      bookingId: '987e6543-e21b-12d3-a456-426614174999',
      participants: [
        {
          userId: 'client-id',
          user: {
            id: 'client-id',
            email: 'client@example.com',
            profile: { firstName: 'Jane', lastName: 'Doe' },
          },
        },
      ],
      createdAt: '2025-12-20T09:00:00.000Z',
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  async createChat(@GetUser('userId') userId: string, @Body() createChatDto: CreateChatDto) {
    return this.chatService.createChat(userId, createChatDto);
  }

  @Post('message')
  @ApiOperation({ summary: 'Send a message in a chat' })
  @ApiResponse({
    status: 201,
    description: 'Message sent successfully',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      chatId: '987e6543-e21b-12d3-a456-426614174999',
      senderId: 'user-id',
      content: 'Hello! I will arrive at 9 AM tomorrow.',
      mediaUrls: [],
      isRead: false,
      createdAt: '2025-12-20T10:30:00.000Z',
      sender: {
        id: 'user-id',
        email: 'user@example.com',
        profile: { firstName: 'John', lastName: 'Smith' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Not a chat participant' })
  @ApiResponse({ status: 404, description: 'Chat not found' })
  async sendMessage(@GetUser('userId') userId: string, @Body() sendMessageDto: SendMessageDto) {
    return this.chatService.sendMessage(userId, sendMessageDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all chats for the authenticated user' })
  @ApiResponse({
    status: 200,
    description: 'List of user chats with last message and unread count',
    example: [
      {
        id: '123e4567-e89b-12d3-a456-426614174000',
        bookingId: '987e6543-e21b-12d3-a456-426614174999',
        participants: [
          {
            userId: 'user-id',
            user: {
              email: 'user@example.com',
              profile: { firstName: 'Jane' },
            },
          },
        ],
        lastMessage: {
          id: 'msg-id',
          content: 'See you tomorrow!',
          createdAt: '2025-12-20T15:00:00.000Z',
        },
        unreadCount: 3,
        booking: {
          id: 'booking-id',
          startTime: '2025-12-21T09:00:00.000Z',
          status: 'ACCEPTED',
        },
      },
    ],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUserChats(@GetUser('userId') userId: string) {
    return this.chatService.getUserChats(userId);
  }

  @Get(':chatId/messages')
  @ApiOperation({ summary: 'Get messages in a chat with pagination' })
  @ApiParam({ name: 'chatId', description: 'Chat ID' })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Number of messages to retrieve',
    example: 50,
  })
  @ApiQuery({
    name: 'cursor',
    required: false,
    description: 'Message ID for pagination cursor',
  })
  @ApiResponse({
    status: 200,
    description: 'List of messages in chronological order',
    example: [
      {
        id: 'msg-1',
        chatId: 'chat-id',
        content: 'Hello!',
        createdAt: '2025-12-20T10:00:00.000Z',
        sender: {
          id: 'user-id',
          email: 'user@example.com',
          profile: { firstName: 'Jane' },
        },
      },
    ],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Not a chat participant' })
  @ApiResponse({ status: 404, description: 'Chat not found' })
  async getChatMessages(
    @GetUser('userId') userId: string,
    @Param('chatId') chatId: string,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
  ) {
    return this.chatService.getChatMessages(userId, chatId, limit ? parseInt(limit) : 50, cursor);
  }

  @Post(':chatId/read')
  @ApiOperation({ summary: 'Mark all messages in chat as read' })
  @ApiParam({ name: 'chatId', description: 'Chat ID' })
  @ApiResponse({
    status: 200,
    description: 'Messages marked as read',
    example: { message: 'Messages marked as read' },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Not a chat participant' })
  @ApiResponse({ status: 404, description: 'Chat not found' })
  async markAsRead(@GetUser('userId') userId: string, @Param('chatId') chatId: string) {
    return this.chatService.markMessagesAsRead(userId, chatId);
  }

  @Get('booking/:bookingId')
  @ApiOperation({ summary: 'Get or create chat by booking ID' })
  @ApiParam({ name: 'bookingId', description: 'Booking ID' })
  @ApiResponse({
    status: 200,
    description: 'Chat for the booking',
    example: {
      id: 'chat-id',
      bookingId: 'booking-id',
      participants: [],
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  async getChatByBookingId(
    @GetUser('userId') userId: string,
    @Param('bookingId') bookingId: string,
  ) {
    return this.chatService.getChatByBookingId(userId, bookingId);
  }

  @Delete('message/:messageId')
  @ApiOperation({ summary: 'Delete a message (sender only)' })
  @ApiParam({ name: 'messageId', description: 'Message ID' })
  @ApiResponse({
    status: 200,
    description: 'Message deleted',
    example: { message: 'Message deleted successfully' },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Can only delete own messages' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  async deleteMessage(@GetUser('userId') userId: string, @Param('messageId') messageId: string) {
    return this.chatService.deleteMessage(userId, messageId);
  }
}
