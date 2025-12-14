# NannyNest API - Setup Complete! 🎉

## What Has Been Built

### ✅ Completed Features

1. **Complete Database Schema** (Prisma)
   - Users & Authentication (with Google OAuth support)
   - Role-based system (NANNY, CLIENT, ADMIN)
   - Profile management (general, nanny-specific, client-specific)
   - KYC & Verification system
   - Booking system (schema ready)
   - Chat & Messaging (schema ready)
   - Wallet & Payments (schema ready)
   - Care Journal (schema ready)
   - Notifications (schema ready)
   - Reviews & Ratings (schema ready)

2. **Authentication Module** (Fully Implemented)
   - ✅ JWT-based authentication
   - ✅ Refresh token mechanism
   - ✅ Google OAuth 2.0 integration
   - ✅ Password hashing with bcrypt
   - ✅ Role-based guards
   - ✅ Custom decorators (@GetUser, @Roles)

3. **Users Module** (Fully Implemented)
   - ✅ User profile management
   - ✅ Nanny profile creation & updates
   - ✅ Client profile creation
   - ✅ Children management for clients
   - ✅ Advanced nanny search with filters

4. **KYC Module** (Fully Implemented)
   - ✅ KYC record creation
   - ✅ Document upload system
   - ✅ Status tracking (PENDING, UNDER_REVIEW, APPROVED, REJECTED)
   - ✅ Submit for review

5. **Module Structure** (Scaffolded)
   - ✅ Bookings (ready for implementation)
   - ✅ Chat (WebSocket gateway scaffolded)
   - ✅ Wallet (ready for implementation)
   - ✅ Payments (ready for implementation)
   - ✅ Admin (ready for implementation)
   - ✅ Notifications (ready for implementation)

## Running Application

The server is currently running on: **http://localhost:3000**

All routes are live and ready for testing!

## Quick Test Commands

### 1. Register a New Client

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "client@example.com",
    "password": "SecurePassword123",
    "role": "CLIENT"
  }'
```

### 2. Register a New Nanny

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "nanny@example.com",
    "password": "SecurePassword123",
    "role": "NANNY"
  }'
```

### 3. Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "client@example.com",
    "password": "SecurePassword123"
  }'
```

### 4. Get User Profile (Protected Route)

```bash
curl -X GET http://localhost:3000/users/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Available API Endpoints

### Authentication

- `POST /auth/register` - Register new user
- `POST /auth/login` - Login
- `GET /auth/google` - Google OAuth
- `GET /auth/google/callback` - Google OAuth callback
- `POST /auth/refresh` - Refresh access token

### Users (Protected)

- `GET /users/me` - Get current user
- `PUT /users/profile` - Update profile
- `POST /users/nanny-profile` - Create nanny profile
- `PUT /users/nanny-profile` - Update nanny profile
- `POST /users/client-profile` - Create client profile
- `POST /users/children` - Add child
- `GET /users/nannies/search` - Search nannies
- `GET /users/:id` - Get user by ID

### KYC (Protected - Nannies Only)

- `POST /kyc` - Create KYC record
- `POST /kyc/documents` - Upload document
- `GET /kyc` - Get KYC status
- `POST /kyc/submit` - Submit for review

## Database

PostgreSQL database `nannynest` is set up with all tables migrated.

View database in Prisma Studio:

```bash
npx prisma studio
```

## Environment Configuration

Current `.env` setup:

```
DATABASE_URL="postgresql://symplytheo@localhost:5432/nannynest"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_SECRET="your-super-secret-refresh-token-key"
REFRESH_TOKEN_EXPIRES_IN="7d"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GOOGLE_CALLBACK_URL="http://localhost:3000/auth/google/callback"
PORT=3000
NODE_ENV="development"
```

⚠️ **Important**: Update the Google OAuth credentials when you set up your Google Cloud project.

## Next Steps - Implementation Roadmap

### Phase 2: Bookings Module

1. Create booking DTOs
2. Implement booking service methods:
   - Create booking
   - Accept/reject booking
   - Start/complete booking
   - Cancel booking
3. Add availability checking
4. Implement booking notifications

### Phase 3: Chat Module

1. Implement WebSocket events
2. Create message persistence
3. Add file upload support
4. Implement read receipts

### Phase 4: Wallet & Payments

1. Integrate Paystack API
2. Implement escrow logic
3. Create payout system
4. Add transaction history

### Phase 5: Care Journal

1. Create journal entry endpoints
2. Add media upload
3. Implement real-time updates

### Phase 6: Admin Dashboard

1. KYC review system
2. User management
3. Booking oversight
4. Analytics

## Project Structure

```
src/
├── auth/
│   ├── decorators/       # @GetUser, @Roles
│   ├── dto/             # Login, Register DTOs
│   ├── guards/          # JWT, Google, Roles guards
│   ├── interfaces/      # Auth types
│   ├── strategies/      # JWT & Google strategies
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── auth.module.ts
├── users/
│   ├── dto/             # User DTOs
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── users.module.ts
├── kyc/
│   ├── dto/             # KYC DTOs
│   ├── kyc.controller.ts
│   ├── kyc.service.ts
│   └── kyc.module.ts
├── bookings/            # Ready for implementation
├── chat/                # WebSocket gateway ready
├── wallet/              # Ready for implementation
├── payments/            # Ready for implementation
├── admin/               # Ready for implementation
├── notifications/       # Ready for implementation
└── common/
    └── prisma.service.ts
```

## Testing

Run tests:

```bash
npm run test          # Unit tests
npm run test:e2e      # E2E tests
npm run test:cov      # Coverage
```

## Useful Commands

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod

# Prisma
npx prisma studio              # GUI for database
npx prisma migrate dev         # Create migration
npx prisma migrate reset       # Reset database (⚠️ dev only)
npx prisma generate            # Generate client
```

## Security Notes

1. ⚠️ Change all JWT secrets in production
2. ⚠️ Add rate limiting (install @nestjs/throttler)
3. ⚠️ Add helmet for security headers
4. ⚠️ Set up CORS properly
5. ⚠️ Enable validation pipes globally
6. ⚠️ Set up proper logging
7. ⚠️ Configure Google OAuth properly

## Support

For questions or issues:

1. Check the main README.md
2. Review Prisma schema documentation
3. Test endpoints with the curl commands above
4. Use Prisma Studio to inspect database

---

**Status**: ✅ MVP Foundation Complete & Running
**Next**: Choose a phase from the roadmap and start implementing!
