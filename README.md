# Dynamic Ticketing Platform

A full-stack event ticketing platform with intelligent dynamic pricing algorithms and robust concurrency control.

## 🚀 Features

- **Dynamic Pricing Engine**: Prices adjust based on time until event, booking velocity, and remaining inventory
- **Concurrency Protection**: Prevents overselling with database-level locking and transactions
- **Real-time Analytics**: Comprehensive metrics for events and system-wide performance
- **Modern Architecture**: Built with Next.js 15, Express.js, PostgreSQL, and Drizzle ORM
- **Responsive Design**: Beautiful, modern UI with excellent user experience

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 with App Router, React 19, Tailwind CSS
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Monorepo**: Turborepo for efficient development
- **Testing**: Jest with comprehensive test coverage
- **Language**: TypeScript (strict mode)

## 📋 Prerequisites

- Node.js 18+
- PostgreSQL 14+
- pnpm (recommended) or npm

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd <repo-folder>
pnpm install
```

### 2. Database Setup

Create a PostgreSQL database and set up environment variables:

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your database credentials
DATABASE_URL="postgresql://username:password@localhost:5432/ticketing_platform"
ADMIN_API_KEY="your-admin-key-here"
```

### 3. Database Migration and Seeding

```bash
# Generate and run migrations
cd packages/database
pnpm db:push

# Seed with sample data
pnpm db:seed
```

### 4. Start Development Servers

```bash
# Start all services (from root)
pnpm dev

# Or start individually:
# API server (port 3001)
cd apps/api && pnpm dev

# Web app (port 3000)
cd apps/web && pnpm dev
```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **API**: http://localhost:3001
- **API Health Check**: http://localhost:3001/health

## 📁 Project Structure

```
├── apps/
│   ├── api/                 # Express.js API server
│   │   ├── src/
│   │   │   ├── controllers/ # Route handlers
│   │   │   ├── services/    # Business logic (pricing engine)
│   │   │   ├── __tests__/   # Comprehensive test suite
│   │   │   └── server.ts    # Server entry point
│   │   └── package.json
│   └── web/                 # Next.js frontend
│       ├── app/
│       │   ├── events/       # Event listing and details
│       │   ├── bookings/     # Booking success page
│       │   ├── my-bookings/ # User bookings
│       │   └── lib/         # Server actions
│       └── package.json
├── packages/
│   ├── database/            # Drizzle ORM setup
│   │   ├── src/
│   │   │   ├── schema.ts    # Database schema
│   │   │   ├── index.ts     # Database client
│   │   │   └── seed.ts      # Sample data
│   │   └── drizzle.config.ts
│   ├── ui/                  # Shared UI components
│   └── eslint-config/       # Shared ESLint config
└── README.md
```

## 🎯 Core Features

### Dynamic Pricing Algorithm

The pricing engine considers three key factors:

1. **Time-based**: Prices increase as event date approaches
   - 30+ days: Base price
   - 7 days: +20%
   - 1 day: +50%

2. **Demand-based**: Prices increase with booking velocity
   - 10+ bookings/hour: +15%
   - 20+ bookings/hour: +30%

3. **Inventory-based**: Prices increase as tickets sell out
   - <20% remaining: +25%

### Concurrency Control

- Database transactions with row-level locking
- Prevents overselling during high-traffic periods
- Comprehensive test coverage for concurrent scenarios

### API Endpoints

**Events**

- `GET /events` - List all events with current pricing
- `GET /events/:id` - Get event details with pricing breakdown
- `POST /events` - Create new event (admin only)

**Bookings**

- `POST /bookings` - Book tickets with concurrency protection
- `GET /bookings?userEmail=:email` - Get user's bookings
- `GET /bookings/event/:eventId` - Get bookings for an event

**Analytics**

- `GET /analytics/events/:id` - Event-specific metrics
- `GET /analytics/summary` - System-wide analytics

**Development**

- `POST /seed` - Seed database with sample data

## 🧪 Testing

### Run Tests

```bash
# Run all tests
pnpm test

# Run API tests specifically
cd apps/api && pnpm test

# Run tests with coverage
cd apps/api && pnpm test --coverage
```

### Test Coverage

- **Pricing Engine**: 100% coverage with unit tests
- **API Controllers**: Comprehensive integration tests
- **Concurrency**: Critical tests preventing overselling
- **Minimum Coverage**: 70% overall

### Key Test Scenarios

1. **Pricing Calculations**: All rule combinations and edge cases
2. **Concurrent Bookings**: Multiple simultaneous requests
3. **Error Handling**: Invalid data and edge cases
4. **API Integration**: End-to-end request/response cycles

## 🔧 Environment Variables

```bash
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/db"

# API Configuration
PORT=3001
ADMIN_API_KEY="your-secure-admin-key"

# Pricing Weights (optional)
TIME_WEIGHT=0.4
DEMAND_WEIGHT=0.3
INVENTORY_WEIGHT=0.3

# Frontend
API_URL="http://localhost:3001"
```

## 📊 Sample Data

The seed script creates 5 sample events with different characteristics:

- Tech Conference 2024 (500 capacity, $100 base)
- Music Festival Summer (2000 capacity, $150 base)
- Startup Pitch Night (200 capacity, $75 base)
- Art Exhibition Opening (150 capacity, $60 base)
- Food & Wine Tasting (100 capacity, $120 base)

## 🚀 Deployment

### Production Build

```bash
# Build all packages
pnpm build

# Start production servers
pnpm start
```

### Docker (Optional)

```bash
# Build and run with Docker Compose
docker-compose up --build
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request
