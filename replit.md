# GraceNetOS™ - Restaurant Management System

## Overview

GraceNetOS™ is an AI-powered restaurant management system designed to optimize inventory, detect spoilage, and provide real-time analytics for hospitality businesses. The system integrates hardware (CubitTek precision scales), AI-driven menu optimization, and faith-based ethical scoring to help restaurants reduce waste while maintaining profitability.

The application serves as a hybrid dashboard combining custom real-time operations with Material Design principles, optimized for restaurant staff to manage inventory, recipes, and daily specials efficiently.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- **Framework**: React 18+ with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with custom design tokens

**Design System:**
- Follows a hybrid approach combining Linear (layouts), Stripe (data presentation), Notion (modularity), and Material Design (components)
- Typography: Inter/Roboto for UI, JetBrains Mono for metrics, Space Grotesk for branding
- Responsive grid: 3-column (desktop), 2-column (tablet), 1-column (mobile)
- Component theming via CSS custom properties supporting light/dark modes

**Key Pages:**
- Dashboard: Real-time metrics, AI-generated specials, hardware integration display
- Inventory: CRUD operations for inventory items with spoilage tracking
- Not Found: 404 error handling

### Backend Architecture

**Technology Stack:**
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for HTTP server
- **Database ORM**: Drizzle ORM
- **Database**: PostgreSQL (via Neon serverless driver)
- **Session Store**: connect-pg-simple for PostgreSQL-backed sessions

**API Design:**
- RESTful endpoints under `/api/*` prefix
- JSON-based request/response format
- Centralized error handling and request logging middleware
- Raw body capture for webhook verification (if needed)

**Core Business Logic:**
- **Ethical Scoring (GraceCore)**: Every significant action receives an ethical alignment score (80-100%) paired with a biblical scripture reference
- **AI Spoilage Detection**: Algorithm identifies inventory items nearing expiration (≤3 days) and matches them with recipes to generate profitable daily specials
- **Inventory Management**: Tracks quantity, shelf life, acquisition date for all ingredients
- **Recipe Management**: Stores recipes with ingredient mappings, cost, and price calculations

**Data Flow:**
1. Client queries data via TanStack Query hooks
2. Express routes handle business logic and database operations
3. In-memory storage (MemStorage) currently implements the data layer with plans for PostgreSQL persistence
4. Real-time updates via polling (3-30 second intervals depending on data type)

### Data Storage Solutions

**Schema Design (Drizzle ORM):**

**Inventory Items Table:**
- Tracks name, quantity, unit, shelf life (days), and acquisition timestamp
- Used for spoilage detection and AI special generation

**Recipes Table:**
- Stores recipe name, ingredients (JSON), cost, and price
- Enables profit margin calculations and special generation

**GraceChain Entries Table:**
- Immutable audit log of ethical decisions
- Records action type, data, ethical score, scripture reference, and timestamp

**Current Implementation:**
- In-memory storage via `MemStorage` class for development/prototyping
- Schema defined for PostgreSQL migration
- Database connection configured via Neon serverless driver

**Migration Strategy:**
- Drizzle Kit configured for schema migrations
- Connection string via `DATABASE_URL` environment variable
- Migration files stored in `/migrations` directory

### Authentication and Authorization

**Current State:**
- Session-based authentication infrastructure in place (connect-pg-simple)
- Cookie-based session management ready for implementation
- No authentication currently enforced (development phase)

**Planned Implementation:**
- User roles for restaurant staff hierarchy
- Session persistence in PostgreSQL
- Protected API routes for sensitive operations

### External Dependencies

**Hardware Integration:**
- **CubitTek Scales**: Precision measurement device (1 centigram accuracy) for inventory management
  - Serial port communication (configured via `CUBITTEK_PORT` environment variable)
  - Mock data currently provided for development without hardware

**Third-Party Services (Prepared/Referenced):**
- **Toast POS Integration**: Partner API key configuration present (`TOAST_API_KEY`)
  - Planned integration for menu synchronization and order data

**AI/ML Components:**
- **PyTorch Models** (referenced in attached assets): LSTM-based predictors for sales forecasting, menu optimization, labor scheduling, and spoilage prediction
  - Current implementation uses simplified algorithms in TypeScript
  - Full neural network integration planned for future releases

**UI Component Libraries:**
- Radix UI: Accessible, unstyled component primitives
- Lucide React: Icon library
- shadcn/ui: Pre-styled component collection
- Embla Carousel: Touch-friendly carousel component
- React Hook Form + Zod: Form validation

**Development Tools:**
- Replit plugins: Runtime error overlay, cartographer (code navigation), dev banner
- esbuild: Server-side bundling for production
- tsx: TypeScript execution for development

**Font Services:**
- Google Fonts: Inter, DM Sans, Fira Code, Geist Mono, Architects Daughter
- Used for multi-tier typography system (UI, metrics, branding)