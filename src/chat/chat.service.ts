import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { SendMessageDto, CreateChatDto } from './dto/chat.dto';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async createChat(userId: string, createChatDto: CreateChatDto) {
    const { bookingId } = createChatDto;

    // Verify booking exists and user has access
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.clientId !== userId && booking.nannyId !== userId) {
      throw new ForbiddenException('You do not have access to this booking');
    }

    // Check if chat already exists
    const existingChat = await this.prisma.chat.findUnique({
      where: { bookingId },
    });

    if (existingChat) {
      return existingChat;
    }

    // Create chat with participants
    const chat = await this.prisma.chat.create({
      data: {
        bookingId,
        participants: {
          create: [{ userId: booking.clientId }, { userId: booking.nannyId }],
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: true,
              },
            },
          },
        },
      },
    });

    return chat;
  }

  async sendMessage(userId: string, sendMessageDto: SendMessageDto) {
    const { chatId, content, mediaUrls } = sendMessageDto;

    // Verify chat exists and user is participant
    const chat = await this.prisma.chat.findUnique({
      where: { id: chatId },
      include: {
        participants: true,
      },
    });

    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    const isParticipant = chat.participants.some((p) => p.userId === userId);
    if (!isParticipant) {
      throw new ForbiddenException('You are not a participant in this chat');
    }

    // Create message
    const message = await this.prisma.message.create({
      data: {
        chatId,
        senderId: userId,
        content,
        mediaUrls: mediaUrls || [],
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
      },
    });

    // Update chat updated timestamp
    await this.prisma.chat.update({
      where: { id: chatId },
      data: { updatedAt: new Date() },
    });

    return message;
  }

  async getChatMessages(userId: string, chatId: string, limit = 50, cursor?: string) {
    // Verify user is participant
    const chat = await this.prisma.chat.findUnique({
      where: { id: chatId },
      include: {
        participants: true,
      },
    });

    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    const isParticipant = chat.participants.some((p) => p.userId === userId);
    if (!isParticipant) {
      throw new ForbiddenException('You are not a participant in this chat');
    }

    // Get messages with pagination
    const messages = await this.prisma.message.findMany({
      where: { chatId },
      take: limit,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: { createdAt: 'desc' },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
      },
    });

    return messages.reverse(); // Return in chronological order
  }

  async getUserChats(userId: string) {
    const chats = await this.prisma.chat.findMany({
      where: {
        participants: {
          some: {
            userId,
          },
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: true,
              },
            },
          },
        },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          include: {
            sender: {
              select: {
                id: true,
                email: true,
                profile: true,
              },
            },
          },
        },
        booking: {
          select: {
            id: true,
            startTime: true,
            endTime: true,
            status: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    // Add unread count for each chat
    const chatsWithUnreadCount = await Promise.all(
      chats.map(async (chat) => {
        const participant = chat.participants.find((p) => p.userId === userId);
        const unreadCount = await this.prisma.message.count({
          where: {
            chatId: chat.id,
            senderId: { not: userId },
            isRead: false,
            createdAt: {
              gt: participant?.lastReadAt || new Date(0),
            },
          },
        });

        return {
          ...chat,
          unreadCount,
          lastMessage: chat.messages[0] || null,
        };
      }),
    );

    return chatsWithUnreadCount;
  }

  async markMessagesAsRead(userId: string, chatId: string) {
    // Verify user is participant
    const chat = await this.prisma.chat.findUnique({
      where: { id: chatId },
      include: {
        participants: true,
      },
    });

    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    const participant = chat.participants.find((p) => p.userId === userId);
    if (!participant) {
      throw new ForbiddenException('You are not a participant in this chat');
    }

    // Update all unread messages from other users
    await this.prisma.message.updateMany({
      where: {
        chatId,
        senderId: { not: userId },
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    // Update participant's last read timestamp
    await this.prisma.chatParticipant.update({
      where: { id: participant.id },
      data: { lastReadAt: new Date() },
    });

    return { message: 'Messages marked as read' };
  }

  async getChatByBookingId(userId: string, bookingId: string) {
    // Verify booking access
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.clientId !== userId && booking.nannyId !== userId) {
      throw new ForbiddenException('You do not have access to this booking');
    }

    // Get or create chat
    const chat = await this.prisma.chat.findUnique({
      where: { bookingId },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: true,
              },
            },
          },
        },
      },
    });

    if (!chat) {
      // Auto-create chat if it doesn't exist
      return this.createChat(userId, { bookingId });
    }

    return chat;
  }

  async deleteMessage(userId: string, messageId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    if (message.senderId !== userId) {
      throw new ForbiddenException('You can only delete your own messages');
    }

    await this.prisma.message.delete({
      where: { id: messageId },
    });

    return { message: 'Message deleted successfully' };
  }
}
