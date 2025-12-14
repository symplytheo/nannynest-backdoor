# NannyNest API

NannyNest is a comprehensive caregiving platform backend built with NestJS, connecting nannies with clients in a secure, efficient, and user-friendly way.

## 🚀 Features

### MVP Phase 1 (Implemented)

- ✅ **Authentication System**
  - Local registration/login with JWT
  - Google OAuth integration
  - Refresh token mechanism
  - Role-based access control (NANNY, CLIENT, ADMIN)

- ✅ **User Management**
  - User profiles with location
  - Nanny profiles (experience, rates, availability)
  - Client profiles with children management
  - Advanced nanny search with filters

- ✅ **KYC & Verification**
  - Document upload system
  - Skills and certifications
  - Multi-stage verification workflow
  - Background check integration ready

- ✅ **Database Schema**
  - Complete relational models for all features
  - Booking system
  - Chat/Messaging
  - Wallet & Payments
  - Care Journal
  - Notifications
  - Reviews & Ratings

## 📋 Tech Stack

- **Framework**: NestJS (TypeScript)
- **Database**: PostgreSQL
- **ORM**: Prisma 7
- **Authentication**: JWT + Passport (Local & Google OAuth)
- **Password Hashing**: bcryptjs
- **Real-time**: WebSockets ready (Socket.io)

## 🛠️ Installation

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

### Setup Steps

1. **Install dependencies**

```bash
npm install
```

2. **Configure environment variables**

   Update `.env` file with your credentials:

```env
DATABASE_URL="postgresql://username@localhost:5432/nannynest"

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

3. **Set up the database**

```bash
# Create database (if not exists)
createdb nannynest

# Run Prisma migrations
npx prisma migrate dev

# Generate Prisma Client
npx prisma generate
```

4. **Start the development server**

```bash
npm run start:dev
```

The API will be available at `http://localhost:3000`

## 📚 API Documentation

### Authentication Endpoints

#### Register

```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123",
  "role": "CLIENT" | "NANNY"
}
```

#### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

#### Google OAuth

```http
GET /auth/google
# Redirects to Google OAuth consent screen

GET /auth/google/callback
# Callback URL after Google authentication
```

#### Refresh Token

```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

### User Endpoints (Protected)

All user endpoints require authentication header:

```
Authorization: Bearer <access-token>
```

#### Get Current User Profile

```http
GET /users/me
```

#### Update Profile

```http
PUT /users/profile
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "bio": "Experienced childcare provider",
  "city": "Lagos",
  "state": "Lagos State",
  "address": "123 Main St"
}
```

#### Create Nanny Profile

```http
POST /users/nanny-profile
Content-Type: application/json

{
  "experience": 5,
  "hourlyRate": 2500,
  "availability": {
    "monday": ["9:00-17:00"],
    "tuesday": ["9:00-17:00"]
  },
  "specialties": ["Newborn care", "Special needs"],
  "languages": ["English", "Yoruba"],
  "maxTravelRadius": 15
}
```

#### Update Nanny Profile

```http
PUT /users/nanny-profile
Content-Type: application/json

{
  "hourlyRate": 3000,
  "isAvailable": true
}
```

#### Create Client Profile

```http
POST /users/client-profile
Content-Type: application/json

{
  "householdInfo": "Family of 4 with 2 young children"
}
```

#### Add Child

```http
POST /users/children
Content-Type: application/json

{
  "name": "Emma",
  "dateOfBirth": "2020-05-15",
  "gender": "Female",
  "allergies": "Peanuts",
  "specialNeeds": "None"
}
```

#### Search Nannies

```http
GET /users/nannies/search?city=Lagos&minRate=2000&maxRate=5000&minExperience=3&specialties=Newborn care
```

Query parameters:

- `city`: Filter by city
- `minRate`: Minimum hourly rate
- `maxRate`: Maximum hourly rate
- `minExperience`: Minimum years of experience
- `specialties`: Comma-separated specialties

### KYC Endpoints (Nanny Only)

#### Create KYC Record

```http
POST /kyc
Content-Type: application/json

{
  "skills": ["CPR", "First Aid", "Newborn Care"],
  "hasDriverLicense": true,
  "hasCar": false
}
```

#### Upload Document

```http
POST /kyc/documents
Content-Type: application/json

{
  "type": "GOVERNMENT_ID",
  "fileUrl": "https://storage.example.com/documents/id.pdf",
  "fileName": "drivers_license.pdf"
}
```

Document types:

- `GOVERNMENT_ID`
- `DRIVERS_LICENSE`
- `PASSPORT`
- `CERTIFICATE`
- `BACKGROUND_CHECK`
- `CPR_CERTIFICATE`
- `FIRST_AID_CERTIFICATE`
- `OTHER`

#### Get KYC Status

```http
GET /kyc
```

#### Submit for Review

```http
POST /kyc/submit
```

## 🗂️ Project Structure

```
src/
├── auth/                 # Authentication module
│   ├── decorators/       # Custom decorators (GetUser, Roles)
│   ├── dto/             # Data transfer objects
│   ├── guards/          # Auth guards (JWT, Google, Roles)
│   ├── interfaces/      # TypeScript interfaces
│   └── strategies/      # Passport strategies
├── users/               # User management
├── kyc/                 # KYC & verification
├── bookings/            # Booking system (ready for implementation)
├── chat/                # Real-time messaging (WebSocket ready)
├── wallet/              # Wallet & transactions
├── payments/            # Payment processing (Paystack integration ready)
├── notifications/       # Push & email notifications
├── admin/               # Admin dashboard
└── common/              # Shared modules (Prisma service)
```

## 🗄️ Database Schema

The database includes:

- **Users & Authentication**: User accounts with OAuth support
- **Profiles**: Role-specific profiles (Nanny, Client)
- **KYC**: Verification documents and status
- **Bookings**: Job requests and scheduling
- **Chat**: Real-time messaging between users
- **Wallet**: Financial transactions and escrow
- **Care Journal**: Daily activity logs during sessions
- **Reviews**: Ratings and feedback system
- **Notifications**: System alerts

## 🔐 Security Features

- Password hashing with bcrypt (10 salt rounds)
- JWT access tokens (15min expiry)
- Refresh tokens (7 days expiry)
- Role-based access control
- OAuth 2.0 with Google
- Input validation ready (class-validator)

## 📝 Next Steps for Full Implementation

### Phase 2 - Bookings

- [ ] Implement booking creation and management
- [ ] Add availability conflict checking
- [ ] Real-time booking notifications
- [ ] Booking status workflow

### Phase 3 - Payments

- [ ] Integrate Paystack for payments
- [ ] Implement escrow system
- [ ] Payout processing for nannies
- [ ] Transaction history

### Phase 4 - Chat & Real-time

- [ ] WebSocket implementation for chat
- [ ] File upload for media
- [ ] Read receipts and typing indicators
- [ ] Push notifications

### Phase 5 - Care Journal

- [ ] Daily log entries (meals, naps, activities)
- [ ] Photo/video uploads
- [ ] Parent read-only access
- [ ] Export/share functionality

### Phase 6 - Reviews & Ratings

- [ ] Post-booking review system
- [ ] Rating calculations
- [ ] Review moderation
- [ ] Trust & safety features

### Phase 7 - Admin Dashboard

- [ ] KYC review panel
- [ ] User management
- [ ] Dispute resolution
- [ ] Analytics and reporting

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📦 Useful Prisma Commands

```bash
# View database in browser
npx prisma studio

# Reset database (development only!)
npx prisma migrate reset

# Create new migration
npx prisma migrate dev --name migration_name

# Check migration status
npx prisma migrate status
```

## 🤝 Contributing

This is a foundational implementation. To continue development:

1. Choose a module from "Next Steps"
2. Implement DTOs, services, and controllers
3. Add proper validation with class-validator
4. Write tests
5. Update this README

## 📄 License

MIT

## 👨‍💻 Author

Built for NannyNest - The Future of Caregiving Connections
