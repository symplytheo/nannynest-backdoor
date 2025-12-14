import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Swagger Configuration
  const config = new DocumentBuilder()
    .setTitle('NannyNest API')
    .setDescription(
      'The NannyNest API - A comprehensive caregiving platform connecting nannies with clients. Features include authentication, profile management, KYC verification, bookings, real-time chat with WebSocket support, payments, and childcare journal tracking.',
    )
    .setVersion('1.0')
    .addTag('Authentication', 'User authentication and registration')
    .addTag('Users', 'User profile and search operations')
    .addTag('KYC', 'Know Your Customer verification for nannies')
    .addTag('Bookings', 'Job booking and scheduling')
    .addTag('Chat', 'Real-time messaging with WebSocket support')
    .addTag('Wallet', 'Financial transactions and earnings')
    .addTag('Payments', 'Payment processing and escrow')
    .addTag('Care Journal', 'Daily childcare activity tracking')
    .addTag('Admin', 'Administrative operations')
    .addTag('Notifications', 'Push notifications and alerts')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);

  console.log(`🚀 Application is running on: http://localhost:${process.env.PORT ?? 3000}`);
  console.log(`📚 Swagger documentation: http://localhost:${process.env.PORT ?? 3000}/api/docs`);
}
bootstrap();
