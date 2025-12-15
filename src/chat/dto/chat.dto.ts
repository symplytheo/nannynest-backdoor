import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsString, IsOptional, IsArray } from "class-validator";

export class SendMessageDto {
  @ApiProperty({
    example: "123e4567-e89b-12d3-a456-426614174000",
    description: "Chat ID to send message to",
  })
  @IsString()
  chatId: string;

  @ApiProperty({
    example: "Hello! I will arrive at 9 AM tomorrow.",
    description: "Message content",
  })
  @IsString()
  content: string;

  @ApiPropertyOptional({
    example: ["https://storage.example.com/images/photo1.jpg"],
    description: "Optional media URLs (images/files)",
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mediaUrls?: string[];
}

export class CreateChatDto {
  @ApiProperty({
    example: "123e4567-e89b-12d3-a456-426614174000",
    description: "Booking ID to create chat for",
  })
  @IsString()
  bookingId: string;
}

export class MarkAsReadDto {
  @ApiProperty({
    example: "123e4567-e89b-12d3-a456-426614174000",
    description: "Chat ID to mark messages as read",
  })
  @IsString()
  chatId: string;
}
