# VoucherVault

## Overview

VoucherVault is a mobile-first coupon wallet application that allows users to store, organize, and manage discount coupons. The app features AI-powered coupon parsing from text or images, enabling users to quickly add coupons by pasting promotional text or uploading coupon screenshots. Built as a full-stack TypeScript application with a React frontend and Express backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **UI Components**: shadcn/ui component library (Radix UI primitives)
- **Animations**: Framer Motion for page transitions and card animations
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Structure**: RESTful endpoints defined in `shared/routes.ts` with Zod schemas for type-safe request/response handling
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **File Uploads**: Multer with memory storage for image processing

### Data Storage
- **Database**: PostgreSQL (connection via DATABASE_URL environment variable)
- **Schema Location**: `shared/schema.ts` for main entities, `shared/models/` for feature-specific models
- **Migrations**: Drizzle Kit with migrations output to `./migrations`
- **Main Entities**:
  - `coupons`: Store coupon details (title, code, description, discount, store, expiry, category)
  - `conversations` and `messages`: Chat history for AI conversations

### AI Integration
- **Provider**: OpenAI-compatible API via Replit AI Integrations
- **Features**:
  - Text/image parsing for coupon extraction
  - Chat functionality for conversational AI
  - Image generation capabilities
- **Configuration**: Uses `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables

### Shared Code Pattern
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts`: Database schemas and Zod validation schemas
- `routes.ts`: API route definitions with input/output type specifications
- `models/`: Feature-specific data models

### Build Process
- **Development**: `tsx` for running TypeScript directly
- **Production Build**: Custom build script using Vite for client and esbuild for server
- **Output**: Client builds to `dist/public`, server bundles to `dist/index.cjs`

## External Dependencies

### Database
- PostgreSQL database (required, configured via `DATABASE_URL`)
- `connect-pg-simple` for session storage
- `drizzle-orm` and `drizzle-kit` for database operations

### AI Services
- OpenAI-compatible API for:
  - Coupon text/image parsing
  - Chat completions
  - Image generation (gpt-image-1 model)

### Key NPM Packages
- `@tanstack/react-query`: Server state management
- `framer-motion`: Animation library
- `date-fns`: Date formatting
- `lucide-react`: Icon library
- `zod`: Runtime type validation
- `multer`: File upload handling
- `p-limit` and `p-retry`: Batch processing utilities for AI operations