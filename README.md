# Car Sharing Backend API

Backend API server for the Car Sharing Platform built with Node.js, TypeScript, Express, and PostgreSQL.

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your configuration:
   - Database URL
   - JWT secret
   - Other required variables

3. **Set up database**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Run migrations
   npm run db:migrate
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:3000`

## 📁 Project Structure

```
backend-api/
├── src/
│   ├── config/          # Configuration files
│   │   ├── database.ts  # Prisma client setup
│   │   └── env.ts       # Environment variables
│   ├── controllers/     # Request handlers
│   │   ├── authController.ts
│   │   ├── userController.ts
│   │   ├── vehicleController.ts
│   │   ├── bookingController.ts
│   │   └── tripController.ts
│   ├── middleware/      # Custom middleware
│   │   ├── auth.ts      # JWT authentication
│   │   ├── errorHandler.ts
│   │   ├── notFoundHandler.ts
│   │   └── validation.ts
│   ├── routes/          # API routes
│   │   ├── authRoutes.ts
│   │   ├── userRoutes.ts
│   │   ├── vehicleRoutes.ts
│   │   ├── bookingRoutes.ts
│   │   └── tripRoutes.ts
│   ├── types/           # TypeScript type definitions
│   │   └── index.ts
│   ├── utils/           # Utility functions
│   │   ├── logger.ts
│   │   └── response.ts
│   └── server.ts        # Main server file
├── prisma/
│   └── schema.prisma    # Database schema
├── package.json
├── tsconfig.json
└── .env.example
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Users
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update user profile (protected)

### Vehicles
- `GET /api/vehicles` - Get all vehicles (with filters)
- `GET /api/vehicles/:id` - Get vehicle details
- `POST /api/vehicles` - Create vehicle (driver only)
- `PUT /api/vehicles/:id` - Update vehicle (driver only)
- `DELETE /api/vehicles/:id` - Delete vehicle (driver only)
- `PUT /api/vehicles/:id/availability` - Toggle availability (driver only)

### Bookings
- `POST /api/bookings` - Create booking (protected)
- `GET /api/bookings` - Get user's bookings (protected)
- `GET /api/bookings/:id` - Get booking details (protected)
- `PUT /api/bookings/:id/accept` - Accept booking (driver only)
- `PUT /api/bookings/:id/reject` - Reject booking (driver only)
- `PUT /api/bookings/:id/cancel` - Cancel booking (protected)

### Trips
- `POST /api/trips/:bookingId/start` - Start trip (driver only)
- `POST /api/trips/:id/end` - End trip (driver only)
- `GET /api/trips` - Get user's trips (protected)
- `GET /api/trips/:id` - Get trip details (protected)
- `PUT /api/trips/:id/location` - Update location (driver only)

## 🗄️ Database

The project uses Prisma ORM with PostgreSQL. The schema includes:

- **User** - User accounts (drivers and riders)
- **Driver** - Driver profiles
- **Vehicle** - Vehicle information
- **Booking** - Booking requests
- **Trip** - Trip records

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-token>
```

## 📝 Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run db:migrate` - Run database migrations
- `npm run db:generate` - Generate Prisma client
- `npm run db:studio` - Open Prisma Studio (database GUI)
- `npm run type-check` - Check TypeScript types without building

## 🛠️ Development

### Adding a new endpoint

1. Create controller in `src/controllers/`
2. Create route in `src/routes/`
3. Add route to `src/server.ts`

### Database changes

1. Update `prisma/schema.prisma`
2. Run `npm run db:migrate`
3. Prisma client will auto-generate

## 📦 Dependencies

### Core
- **express** - Web framework
- **typescript** - TypeScript compiler
- **@prisma/client** - Database ORM
- **jsonwebtoken** - JWT authentication
- **bcryptjs** - Password hashing

### Security
- **helmet** - Security headers
- **cors** - Cross-origin resource sharing
- **express-rate-limit** - Rate limiting

### Development
- **nodemon** - Auto-restart on changes
- **ts-node** - TypeScript execution
- **prisma** - Database toolkit

## 🚧 Next Steps

- [ ] Add file upload for vehicle photos
- [ ] Implement real-time features with Socket.io
- [ ] Add email notifications
- [ ] Add SMS notifications
- [ ] Implement payment processing
- [ ] Add rating system
- [ ] Add admin dashboard endpoints

## 📄 License

ISC

