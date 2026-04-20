# Mercurius Payment Processor

CSV payment processing system with email notifications and real-time validation.

## Features

- **CSV Processing**: Bulk payment loading from CSV files
- **Dynamic Validation**: Configurable payment methods from database  
- **Email Notifications**: Automatic processing summary
- **PostgreSQL Database**: Persistent storage with Prisma ORM
- **REST API**: File upload endpoint for CSV processing
- **Web Frontend**: Interface for file uploads
- **Spanish Messages**: User-friendly and actionable errors

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Setup
```bash
# Start PostgreSQL with Docker
docker-compose up -d postgres

# Create .env file
cp .env.example .env

```

### 3. Environment Configuration
```bash

# Run migrations
npx prisma migrate dev

# Seed initial payment methods
npm run prisma:seed

# (Optional) View data with Prisma Studio
npx prisma studio

```

### 4. Configure Email (see tutorial below)
### 5. Start Server
```bash
npm run dev
```

## Gmail App Password Configuration

### Why App Password is Required

Gmail **does not allow** using your normal password for applications. You need to generate a specific **application password**.

### Step by Step Guide:

#### Step 1: Enable Two-Factor Authentication
- Go to [myaccount.google.com/security](https://myaccount.google.com/security)
- Find "2-Step Verification" 
- **Must be ENABLED** (required for App Passwords)

#### Step 2: Generate App Password
- Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
- **If option doesn't appear**: Verify 2FA is enabled
- Set app name
- Click "Generate"

#### Step 3: Copy the Password
Google will show something like: `duzt anww belk jbsf`
- **IMPORTANT**: 16 characters with spaces
- Copy **exactly** as shown (with spaces)

#### Step 4: Configure in .env
```bash
# In your .env file
EMAIL_FROM=your-email@gmail.com
EMAIL_PASS=duzt anww belk jbsf    # The App Password you generated
TEST_EMAIL=notification-recipient@gmail.com
```

### Common Issues:

| Error | Cause | Solution |
|-------|-------|---------|
| "Missing credentials for PLAIN" | EMAIL_PASS empty | Generate App Password |
| "Invalid login" | Using normal password | Use App Password, not Gmail password |
| "Username and Password not accepted" | 2FA not enabled | Enable two-step verification |

## Configuration

### Environment Variables (.env)

```bash
NODE_ENV=development
PORT=3000

# PostgreSQL Database
DATABASE_URL="postgresql://user:pass@localhost:5432/mercurius?schema=public"

# Email Configuration
EMAIL_FROM=your-email@gmail.com           # Your Gmail (auth + sender)
EMAIL_PASS=your-app-password             # Google App Password
EMAIL_FROM_NAME=Mercurius Payments       # Display name in emails
TEST_EMAIL=recipient@gmail.com           # Where to receive notifications

# SMTP Settings (Gmail recommended configuration)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false                       # false for STARTTLS (port 587)
EMAIL_MOCK=false                         # true for testing without real email

# File Upload
MAX_FILE_SIZE=5242880                    # 5MB in bytes
```

## Usage

### 1. Web Interface
```bash
npm run dev
```
Visit: http://localhost:3000

### 2. REST API

#### Upload CSV:
```bash
curl -X POST http://localhost:3000/api/payments/upload \
  -F "file=@payments.csv"
```

### 3. Expected CSV Format

```csv
documento_cliente,fecha_pago,monto,medio_pago,observaciones
12345678,2024-01-15,1500.50,EFECTIVO,Office payment
87654321,15/01/2024,2300,TARJETA,Visa payment
```

**Fields:**
- `documento_cliente`: Maximum 20 characters
- `fecha_pago`: dd/MM/yyyy, dd-MM-yyyy, dd.MM.yyyy, yyyy-MM-dd
- `monto`: Decimal number (use . as separator)
- `medio_pago`: EFECTIVO, TARJETA, TRANSFERENCIA
- `observaciones`: Optional

## Available Scripts

```bash
# Development
npm run dev              # Server with hot-reload
npm run build           # Compile TypeScript
npm start               # Production server

# Database  
npm run prisma:migrate  # Run migrations
npm run prisma:studio   # Open Prisma Studio
npm run prisma:reset    # Reset database (CAUTION!)

# Testing
npm test                # Unit tests
npm run test:email      # Test email configuration

# Utils
npm run lint            # ESLint
npm run format          # Prettier
```

## Project Structure

```
src/
├── modules/
│   ├── payments/           # Payment logic
│   ├── csv/                # CSV processing  
│   ├── payment-method/     # Payment method validation
│   └── email/              # Email notifications
├── middlewares/            # Express middlewares
├── shared/                 # Shared utilities
└── routes/                 # API routes

public/                     # Static frontend
prisma/                     # Schema and migrations
tests/                      # Unit tests
```

## Technical Stack

- **Backend**: TypeScript + Node.js + Express
- **ORM**: Prisma with PostgreSQL
- **Validation**: Inline validation with Spanish messages  
- **Email**: Nodemailer + Gmail SMTP
- **Architecture**: Modular architecture with Repository Pattern
- **Testing**: Jest

## Troubleshooting

### Email Issues:
1. Verify 2FA enabled in Gmail
2. Use App Password, not normal password
3. Check SPAM/Promotions folder
4. Test with: `npm run test:email`

### Database Issues:
1. Verify PostgreSQL running: `docker-compose ps`
2. Run migrations: `npx prisma migrate dev`
3. Check DATABASE_URL in .env

### CSV Processing Issues:
1. Verify format (comma-separated)
2. Exact headers: `documento_cliente,fecha_pago,monto,medio_pago,observaciones`
3. Maximum size: 5MB
4. Review errors in web interface

## Support

For specific issues, check server logs or contact the development team.

## Testing

### Test Strategy

**Philosophy**: Tests match the current implementation level - no tests for unimplemented features.

### Available Test Commands

```bash
# Run all tests (unit tests only)
npm test

```

### Test Coverage

**Current Status**: ✅ **12/12 unit tests passing (100%)**

#### ✅ Active Unit Tests:
- **PaymentMethodValidator**: Dynamic validation with caching (12 tests)
  - Payment method code validation
  - Cache optimization
  - Error handling

#### Test Philosophy:
- **Unit Tests**: Core business logic with mocked dependencies ✅
- **Focused Testing**: Only test implemented functionality
- **100% Pass Rate**: All tests verify current working features

**Rationale**: Clean test suite that validates actual functionality without infrastructure dependencies.

## Technical Decisions

### Database & ORM

#### PostgreSQL
- **ACID Compliance**: Ensures data integrity for financial transactions
- **JSON Support**: Native JSON columns for flexible data structures when needed  
- **Mature Ecosystem**: Extensive tooling, monitoring, and community support
- **Production-Ready**: Proven track record in enterprise environments
- **Query Performance**: Advanced indexing and query optimization capabilities
- **Development Experience**: Familiar technology stack with extensive prior experience

#### Prisma ORM
- **Type Safety**: Auto-generated TypeScript types from database schema
- **Migration Management**: Version-controlled schema evolution with automatic migration generation
- **Developer Experience**: Intuitive query API with IntelliSense support
- **Schema-First Approach**: Database schema as single source of truth

#### Docker for Development
- **Environment Consistency**: Identical database setup across development machines
- **Rapid Setup**: `docker-compose up -d postgres` for instant PostgreSQL instance
- **Isolation**: No local system PostgreSQL conflicts
- **CI/CD Ready**: Same container used in development and production pipelines

### Architecture Design

#### Modular Monolithic Architecture
- **Segregation of Responsibilities**: Clear separation between payments, CSV processing, and email modules
- **Future Scalability**: Modules designed for easy extraction into microservices when needed
- **Maintainability**: Each module has defined boundaries and interfaces
- **Development Speed**: Faster development compared to distributed systems complexity

#### Repository Pattern
- **Data Access Abstraction**: Business logic decoupled from database implementation details
- **Testability**: Easy to mock data layer for unit testing
- **Multiple Data Sources**: Future flexibility to integrate different databases or APIs
- **Query Optimization**: Centralized location for database query logic

#### Service Layer Pattern
- **Separation of Concerns**: Business logic isolated from HTTP layer
- **Reusability**: Services can be used by different controllers or modules
- **Testability**: Easy to mock dependencies for unit testing
- **Maintainability**: Clear boundaries between layers

### Framework & Language Stack

#### Express.js
- **Maturity & Stability**: Battle-tested framework with extensive middleware ecosystem
- **Flexibility**: Unopinionated architecture allows custom design patterns
- **Community Support**: Large ecosystem of plugins and middleware
- **Performance**: Lightweight and fast for REST API development
- **Familiar Technology**: Leveraging existing expertise for faster development

> **Note**: NestJS would provide better built-in dependency injection, but Express chosen for current familiarity and project timeline

#### TypeScript
- **Compile-Time Type Safety**: Catch errors during development rather than runtime
- **Enhanced IDE Support**: Better IntelliSense, refactoring, and navigation
- **Code Documentation**: Types serve as living documentation for APIs
- **Scalability**: Easier to maintain and refactor large codebases
- **Modern JavaScript Features**: Access to latest ECMAScript features with backward compatibility

### Email System

#### SMTP with Strategy Pattern
- **Flexibility**: Switch between mock (development) and real SMTP (production) adapters
- **Gmail Integration**: Leveraging Gmail's reliable SMTP infrastructure
- **First-Time Implementation**: Learning opportunity for SMTP integration patterns
- **Testability**: Mock adapter enables unit testing without sending real emails

#### Nodemailer
- **Industry Standard**: De facto library for SMTP in Node.js ecosystem
- **Feature Rich**: Support for HTML templates, attachments, and various SMTP providers
- **Security**: Built-in support for modern authentication methods (OAuth2, App Passwords)
- **Reliability**: Mature library with extensive testing and community support

### Development & Quality

#### Testing Strategy
- **Unit Tests**: Core business logic validation with mocked dependencies
- **Coverage Focus**: Test implemented functionality, not infrastructure
- **Jest Framework**: Comprehensive testing suite with TypeScript support

#### Code Quality
- **ESLint + Prettier**: Consistent code formatting and linting rules
- **Path Aliases**: Clean import statements with @modules/, @shared/ prefixes
- **Error Handling**: Centralized error handling with user-friendly messages
- **Logging**: Structured logging for debugging and monitoring

---

**Ready to process payments!** Start by uploading a test CSV at http://localhost:3000

---

## Production Improvements

This project was developed as a technical challenge. For a production environment, the following improvements are recommended:

### Authentication and Authorization
Implement authentication system (JWT, OAuth2, or similar) to control access to the file upload endpoint. Payment data is sensitive information that requires clear identification of who is uploading it to the system.

### Audit System
Develop `audit_logs` tables to record all critical operations: who uploaded each file, when, from which IP, and what changes were made to the database. This is essential for legal compliance, troubleshooting, and incident tracking.

### Separate Frontend
Migrate current frontend to a dedicated application with Next.js or React. This would enable better user experience, real-time validations, progressive result loading, and clear separation between frontend and backend.

### CI/CD Pipeline
Configure automated deployment pipeline with GitHub Actions, GitLab CI, or similar. Include: automated tests, static code analysis, optimized builds, and deploys to staging/production with automatic rollback on errors.

### Professional Email Service
Replace direct SMTP with specialized services like SendGrid, AWS SES, or Postmark. They offer better deliverability, email tracking, bounce handling, professional templates, and avoid Gmail rate limits.

### Monitoring and Observability
Implement APM (Application Performance Monitoring) with tools like New Relic, Datadog, or Sentry for real-time error tracking, performance metrics, and automatic alerts on anomalies.

### Additional Security
Add rate limiting to prevent upload endpoint abuse, implement more restrictive CORS for production, and add additional file validation (antivirus scanning for uploaded files).