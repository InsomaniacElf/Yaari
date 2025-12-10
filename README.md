# <img src="yaari\src\assets\yaari-logo.svg" alt="Yaari Logo" width="40" style="vertical-align: middle;"> Yaari – Smart Skincare Management System

A management system that helps users manage their skincare inventory, track product expiry dates, analyze ingredients and their skin type for personalized routines and product recommendations.

[![Watch Demo](./Documentation/Demo/demo.gif)](./Documentation/Demo/demo.mp4)


## Table of Contents

- [Problem Statement](#problem-statement)
- [Solution Architecture](#solution-architecture)
- [Tech Stack](#tech-stack)
- [Key Features](#key-features)
- [Business Model](#business-model)
- [Competition Analysis](#competition-analysis)
- [Setup Instructions](#setup-instructions)
- [Test Credentials](#test-credentials)
- [Schedule](#schedule)
- [Project Structure](#project-structure)
- [Legal Aspects](#legal-aspects)
- [Future Plans](#future-plans)
- [Contributors](#contributors)

---

## Problem Statement

### The Challenge

Modern consumers face significant challenges in managing their skincare products effectively:

1. **Product Waste**: Users often forget product expiry dates, leading to expired products being used (potentially harmful) or wasted (economic loss)
2. **Safety Concerns**: Difficulty in checking ingredients for allergens, harmful components, or conflicting active ingredients
3. **Information Overload**: Overwhelming amount of skincare products with complex ingredient lists
4. **Routine Management**: Lack of tools to organize and track skincare routines effectively
5. **Personalization Gap**: Generic recommendations that don't account for individual skin types and concerns

### Why This Matters

- **Health & Safety**: Using expired products or incompatible ingredients can cause skin irritation, allergies, or worse
- **Financial Impact**: The global skincare market is worth $180B+ annually, with significant waste due to poor product management
- **Relevance**: This problem will remain relevant for 2-10 years as:
  - Skincare awareness continues to grow
  - Product complexity increases with new active ingredients
  - Consumers seek more personalized, data-driven solutions
  - Sustainability concerns drive reduction of product waste

---

## Solution Architecture

### System Overview

Yaari is a modern full-stack application built with a **React frontend** and **Supabase backend**, featuring AI-powered analysis and real-time data synchronization.

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (React)                     │
│  ┌────────────┐  ┌──────────────┐  ┌────────────────────┐  │
│  │ Inventory  │  │   Routines   │  │   Skin Analysis    │  │
│  │ Management │  │   Designer   │  │   (AI-Powered)     │  │
│  └────────────┘  └──────────────┘  └────────────────────┘  │
│  ┌────────────┐  ┌──────────────┐  ┌────────────────────┐  │
│  │  Barcode   │  │     OCR      │  │   Notifications    │  │
│  │  Scanner   │  │  Ingredients │  │   & Alerts         │  │
│  └────────────┘  └──────────────┘  └────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Supabase Backend                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              PostgreSQL Database                      │  │
│  │  • user_inventory    • routines                      │  │
│  │  • skin_profiles     • product_catalog               │  │
│  │  • ingredients       • product_history               │  │
│  │  • routine_history   • profiles                      │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         Edge Functions (Serverless Backend)           │  │
│  │  • ai-recommendations  • barcode-lookup              │  │
│  │  • ailab-skin-analysis • gemini-search               │  │
│  │  • ocr-ingredients                                    │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │          Authentication & Authorization               │  │
│  │  • Email/Password Auth  • Row Level Security         │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   External APIs                              │
│  • Google Gemini AI      • AILab Tools                      │
│  • Barcode Lookup API    • Open Beauty Facts               │
└─────────────────────────────────────────────────────────────┘
```

### Information Architecture

1. **User Authentication Layer**
   - Secure email/password authentication
   - Persistent sessions with auto-refresh
   - Profile management

2. **Data Layer**
   - PostgreSQL database with row-level security
   - Real-time data synchronization
   - Automated backups and versioning

3. **Business Logic Layer**
   - Serverless Edge Functions for complex operations
   - AI integration for skin analysis and recommendations
   - External API integrations

4. **Presentation Layer**
   - Responsive React components
   - Real-time UI updates
   - Progressive Web App capabilities

---

## Tech Stack

### Frontend
- **Framework**: React 18.3.1 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: Radix UI primitives + shadcn/ui
- **State Management**: TanStack Query (React Query)
- **Routing**: React Router DOM
- **Form Handling**: React Hook Form + Zod validation
- **Animations**: Framer Motion (via Tailwind)
- **Icons**: Lucide React
- **Notifications**: Sonner (toast notifications)
- **Theme**: Next Themes (dark/light mode)

### Backend
- **Database**: PostgreSQL (via Supabase)
- **Backend-as-a-Service**: Supabase
  - Authentication
  - Row Level Security (RLS)
  - Edge Functions (Deno runtime)
  - Real-time subscriptions
- **API Integration**: RESTful APIs

### AI & External Services
- **Google Gemini AI**: Product recommendations, ingredient analysis, OCR
- **AILab Tools**: Skin analysis and metrics
- **Barcode Lookup API**: Product information retrieval
- **Open Beauty Facts**: Ingredient database

### Development Tools
- **TypeScript**: Type safety and better DX
- **ESLint**: Code linting
- **Git**: Version control
- **Docker**: Containerization support

---

## Key Features

### Frontend Features

#### 1. **Product Inventory Management** 
- **CRUD Operations**: Full Create, Read, Update, Delete functionality
- **Smart Forms**: Validation and error handling
- **Product Cards**: Visual, card-based product display
- **Search & Filter**: Find products quickly by name, brand, category
- **Sorting**: Sort by expiry date, purchase date, rating
- **Archive System**: Soft-delete products without losing history
- **Wishlist**: Track products to purchase
- **Product Details Dialog**: Detailed view with all product information

#### 2. **Barcode Scanner** 
- Real-time barcode scanning using device camera
- Automatic product lookup from external database
- Pre-filled forms with scanned product data
- Support for multiple barcode formats (EAN-13, UPC-A, etc.)
- Fallback manual entry option

#### 3. **OCR Ingredient Scanner** 
- **Image-to-Text**: Scan ingredient lists from product labels
- **AI-Powered**: Uses Google Gemini Vision API
- **Automatic Parsing**: Converts comma-separated ingredients to array
- **Image Preview**: Shows uploaded image before processing
- **Error Handling**: Graceful fallbacks for poor quality images

#### 4. **Routine Designer** 
- **Drag & Drop**: Intuitive product arrangement
- **AM/PM Routines**: Separate morning and evening routines
- **Multiple Routines**: Create unlimited custom routines
- **Visual Order**: See your routine at a glance
- **Product Integration**: Pull directly from inventory
- **Routine History**: Track routine changes over time
- **Share Routines**: Export routines as shareable links

#### 5. **AI Skin Analysis** 
- **Image-Based Analysis**: Upload selfie for skin analysis
- **Skin Type Detection**: Identify oily, dry, combination, sensitive skin
- **Concern Detection**: Identify acne, wrinkles, dark spots, etc.
- **Severity Scoring**: Low/Medium/High severity ratings
- **Skin Metrics**: 
  - Hydration levels
  - Elasticity
  - Texture quality
  - Radiance
- **AI Recommendations**: Personalized product suggestions based on analysis
- **Progress Tracking**: Save and compare analyses over time

#### 6. **Ingredient Conflict Detection** 
- **Real-time Analysis**: Checks routines for ingredient conflicts
- **Visual Warnings**: Highlights conflicting products in red
- **Detailed Explanations**: Shows which ingredients conflict and why
- **Safety First**: Prevents harmful ingredient combinations

#### 7. **Expiry Tracking & Notifications** 
- **Visual Indicators**: Color-coded expiry status (red=expired, yellow=expiring soon)
- **Smart Alerts**: Automatic notifications for expiring products
- **Dashboard Summary**: Overview of expiring products
- **PAO Tracking**: Period After Opening monitoring
- **Email Notifications**: (Future) Email alerts for expiring products

#### 8. **Responsive Design** 
- Mobile-first approach
- Tablet and desktop optimized
- Touch-friendly interfaces
- Adaptive layouts

#### 9. **Dark/Light Theme** 
- System preference detection
- Manual theme toggle
- Persistent theme selection
- Smooth transitions

#### 10. **Advanced UI/UX**
- **Toast Notifications**: Real-time feedback for all actions
- **Loading States**: Skeleton loaders and spinners
- **Error Boundaries**: Graceful error handling
- **Accessibility**: ARIA labels, keyboard navigation
- **Smooth Animations**: Page transitions and micro-interactions

### Backend Features

#### 1. **Database Architecture** 
- **8 Core Tables**:
  - `user_inventory`: User's product collection
  - `routines`: Skincare routines with product order
  - `routine_history`: Historical routine snapshots
  - `skin_profiles`: User skin analysis data
  - `product_catalog`: Global product database
  - `ingredients`: Comprehensive ingredient database (50,000+ ingredients)
  - `product_history`: Audit log of product changes
  - `profiles`: Extended user profile data

- **Advanced Features**:
  - Row Level Security (RLS) on all tables
  - Foreign key relationships
  - Indexed searches for performance
  - Fuzzy text search using pg_trgm
  - Automatic timestamp triggers

#### 2. **Authentication System** 
- Email/password authentication
- Google OAuth integration for one-click sign-in
- Secure session management with auto-refresh tokens
- Row-level security ensures users only see their own data
- Automatic profile creation on signup
- Persistent sessions across browser restarts

#### 3. **Edge Functions (Serverless Backend)** ⚡

##### a. `ai-recommendations`
- **Purpose**: Generate personalized skincare recommendations
- **Technology**: Google Gemini AI
- **Features**:
  - Skin type-based recommendations
  - Concern-specific product suggestions
  - Ingredient analysis and explanations
  - Context-aware responses

##### b. `ailab-skin-analysis`
- **Purpose**: Advanced skin analysis from images
- **Technology**: AILab Tools API
- **Output**:
  - Skin type detection
  - Multiple concern identification
  - Severity scoring
  - Quantitative skin metrics

##### c. `barcode-lookup`
- **Purpose**: Fetch product information from barcode
- **Technology**: Barcode Lookup API + Open Beauty Facts
- **Fallback Chain**: Multiple APIs for reliability

##### d. `gemini-search`
- **Purpose**: Intelligent product search and discovery
- **Technology**: Google Gemini AI
- **Features**:
  - Natural language product search
  - Semantic understanding
  - Contextual results

##### e. `ocr-ingredients`
- **Purpose**: Extract ingredient lists from product photos
- **Technology**: Google Gemini Vision API
- **Features**:
  - High accuracy OCR
  - Handles poor quality images
  - Automatic text cleaning

#### 4. **Data Security** 🔒
- Row Level Security policies on all tables
- Users can only access their own data
- Secure API key management
- Encrypted data at rest
- HTTPS enforcement

#### 5. **Performance Optimization** 🚀
- Database indexing for fast queries
- Edge function caching
- Optimized SQL queries
- Connection pooling

---

### Wireframes
Wireframes can be found in folder `/documentation/wireframes`

---
## Business Model

### Revenue Streams

#### 1. **Brand Partnerships** 
- Partner with skincare brands for featured product recommendations
- Sponsored placements in AI recommendation results
- Commission-based affiliate marketing for product purchases
- Premium brand profiles with enhanced visibility

#### 2. **Retail Store Integration** 
- Partnerships with physical retailers (Watson, Guardian, Sephora, Ulta)
- In-store product recommendations via QR codes
- Inventory synchronization with retail partners
- Drive foot traffic with personalized product availability

#### 3. **Freemium Model** 
- **Free Tier**:
  - Basic inventory management (up to 50 products)
  - 1 routine
  - Basic skin analysis (1 per month)
  - Standard ingredient scanning
  
- **Premium Tier** ($4.99/month):
  - Unlimited products
  - Unlimited routines
  - Unlimited AI skin analyses
  - Advanced routine sharing
  - Priority support
  - Ad-free experience
  - Export/import data

#### 4. **Data Insights** 
- Anonymized, aggregated data insights for brands
- Skincare trend reports
- Consumer behavior analytics
- Market research services

### Value Proposition

**For Users**:
- Free access to core product management features
- Safety and health through expiry tracking and ingredient analysis
- Personalized, AI-powered recommendations
- Reduced product waste = cost savings

**For Brands**:
- Direct access to engaged skincare consumers
- Data-driven insights into consumer preferences
- Performance-based advertising
- Increased product discovery

**For Retailers**:
- Enhanced in-store experience
- Digital integration with physical stores
- Customer loyalty and retention
- Competitive differentiation

### Go-to-Market Strategy

1. **Phase 1**: Launch free version, build user base
2. **Phase 2**: Establish partnerships with 2-3 major brands
3. **Phase 3**: Integrate with retail stores in key markets
4. **Phase 4**: Launch premium tier
5. **Phase 5**: Expand to mobile apps (iOS/Android)

---

## Competition Analysis

### Direct Competitors

#### 1. **Beautylish**
- **Focus**: E-commerce + inventory
- **Strengths**: Large product catalog, shopping integration
- **Weaknesses**: No ingredient analysis, no AI recommendations, no expiry tracking
- **Our Advantage**: Free tier, AI-powered analysis, safety focus

#### 2. **SkinSort**
- **Focus**: Ingredient analysis and product recommendations
- **Strengths**: Detailed ingredient information
- **Weaknesses**: No inventory management, no routine designer, limited barcode support
- **Our Advantage**: Full inventory system, visual routine builder, expiry tracking

#### 3. **Think Dirty**
- **Focus**: Product safety ratings
- **Strengths**: Large database, barcode scanning
- **Weaknesses**: No inventory, no routines, limited personalization
- **Our Advantage**: Personal inventory, AI recommendations, routine management

#### 4. **Vanity Planet (App)**
- **Focus**: Beauty device management
- **Strengths**: Device integration
- **Weaknesses**: Limited to Vanity Planet products, no ingredient analysis
- **Our Advantage**: Brand agnostic, comprehensive ingredient database

### Indirect Competitors

- **Notion/Spreadsheets**: Manual tracking (time-consuming, no automation)
- **Notes Apps**: Basic lists (no features, no intelligence)
- **Brand Apps**: Single-brand focus (limited scope)

### Our Unique Differentiation

1. **All-in-One Solution**: Inventory + Routines + Analysis + Safety
2. **AI-Powered Intelligence**: Personalized recommendations based on actual skin analysis
3. **Expiry Management**: Only app with comprehensive expiry tracking and alerts
4. **Conflict Detection**: Unique ingredient compatibility checking
5. **Free Core Features**: Accessible to all users
6. **Open Source Potential**: Community-driven improvements

---

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Supabase account
- Supabase CLI: `npm install -g supabase`
- API Keys:
  - Google Gemini API Key ([Get here](https://makersuite.google.com/app/apikey))
  - AILab API Key
  - Barcode Lookup API Key

### Quick Start

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd yaari-skincare
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Set Up Environment Variables**
   
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
   VITE_SUPABASE_PROJECT_ID=your_project_id
   ```

4. **Link Supabase Project**
   ```bash
   supabase login
   supabase link --project-ref your-project-id
   ```

5. **Run Database Migrations**
   ```bash
   supabase db push
   ```
   This will create all necessary tables with Row Level Security policies.

6. **Configure Google OAuth** (Required for Google Sign-In)
   
   a. **Create Google OAuth Credentials:**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create a new project or select existing one
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth Client ID"
   - Select "Web application"
   - Add authorized JavaScript origins:
     - `http://localhost:5173` (development)
     - Your production URL
   - Add authorized redirect URIs:
     - `https://your-project-id.supabase.co/auth/v1/callback`
   
   b. **Configure in Supabase:**
   - Go to Supabase Dashboard → Authentication → Providers
   - Enable Google provider
   - Paste your Client ID and Client Secret
   - Save configuration
   
   c. **Set URL Configuration:**
   - Go to Authentication → URL Configuration
   - Set Site URL to your app URL
   - Add Redirect URLs for development and production

7. **Deploy Edge Functions**
   ```bash
   supabase functions deploy ai-recommendations
   supabase functions deploy ailab-skin-analysis
   supabase functions deploy barcode-lookup
   supabase functions deploy gemini-search
   supabase functions deploy ocr-ingredients
   ```

8. **Configure API Secrets**
   ```bash
   supabase secrets set GOOGLE_GEMINI_API_KEY=your_key
   supabase secrets set AILAB_API_KEY=your_key
   supabase secrets set BARCODELOOKUP_API_KEY=your_key
   ```

9. **Import Sample Data** (Optional)
   
   If you have existing CSV data to import:
   ```bash
   # Get database connection string from Supabase Dashboard
   psql $DATABASE_URL -c "\COPY profiles FROM 'profiles-export.csv' CSV HEADER DELIMITER ';'"
   psql $DATABASE_URL -c "\COPY user_inventory FROM 'user_inventory-export.csv' CSV HEADER DELIMITER ';'"
   psql $DATABASE_URL -c "\COPY routines FROM 'routines-export.csv' CSV HEADER DELIMITER ';'"
   psql $DATABASE_URL -c "\COPY skin_profiles FROM 'skin_profiles-export.csv' CSV HEADER DELIMITER ';'"
   ```
   
   See [MIGRATION.md](./MIGRATION.md) for detailed import instructions.

10. **Run Development Server**
    ```bash
    npm run dev
    ```

11. **Open Browser**
    Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

### Docker Support

```bash
# Development
docker-compose -f docker-dev.yml up

# Production
docker-compose up
```

---

## Test Credentials

You can use the following credentials to log in with the sample/test account:

- **Username**: `user@user.com`  
- **Password**: `pass1234`  

---

## Schedule

| Week | Focus            | Deliverables                |
| ---- | ---------------- | --------------------------- |
| 1    | Setup & Docs     | Repo, architecture doc      |
| 2–3  | Frontend UI      | Functional pages from Figma |
| 4    | Backend setup    | CRUD + DB models            |
| 5–6  | Advanced backend | Alerts + conflict detection |
| 7    | Integration      | Full flow working           |
| 8    | Novel features   | Smart UI or analytics       |
| 9    | Docs & testing   | README + fixes              |
| 10   | Demo video       | Final submission            |

---

## Project Structure

```
yaari-skincare/
├── src/
│   ├── components/          # React components
│   │   ├── ui/             # Reusable UI components (shadcn)
│   │   ├── BarcodeScanner.tsx
│   │   ├── OCRScanner.tsx
│   │   ├── ProductCard.tsx
│   │   ├── ProductDialog.tsx
│   │   ├── Navbar.tsx
│   │   └── ...
│   ├── pages/              # Page components
│   │   ├── Landing.tsx
│   │   ├── Auth.tsx
│   │   ├── Inventory.tsx
│   │   ├── Routines.tsx
│   │   ├── SkinAnalyzer.tsx
│   │   └── ...
│   ├── lib/                # Utility functions
│   │   ├── supabaseStorage.ts
│   │   ├── skinAnalysis.ts
│   │   ├── barcodeApi.ts
│   │   ├── gemini.ts
│   │   └── ...
│   ├── integrations/       # External integrations
│   │   └── supabase/
│   │       ├── client.ts
│   │       └── types.ts
│   ├── hooks/              # Custom React hooks
│   ├── types/              # TypeScript type definitions
│   ├── index.css           # Global styles + design tokens
│   └── App.tsx             # Main app component
├── supabase/
│   ├── functions/          # Edge Functions
│   │   ├── ai-recommendations/
│   │   ├── ailab-skin-analysis/
│   │   ├── barcode-lookup/
│   │   ├── gemini-search/
│   │   └── ocr-ingredients/
│   └── migrations/         # Database migrations
├── public/                 # Static assets
├── docs/                   # Documentation
├── MIGRATION.md           # Migration guide
├── README.md              # This file
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── vite.config.ts
```

---

## Legal Aspects

### Open Source Components

This project uses the following open-source libraries and APIs:

**Frontend Libraries** (MIT License):
- React, React Router DOM, React Hook Form
- Tailwind CSS, Radix UI, shadcn/ui
- TanStack Query, Lucide React, Sonner

**Backend**:
- Supabase (Apache 2.0 License)
- PostgreSQL (PostgreSQL License)

**External APIs**:
- Google Gemini AI (Commercial API - requires API key)
- AILab Tools (Commercial API - requires API key)
- Barcode Lookup API (Commercial API - requires API key)
- Open Beauty Facts (Open Database License)

### Licensing

This project is currently **proprietary** with potential for open-source release under MIT or Apache 2.0 license after commercial validation.

**Considerations**:
- ✅ **Open Source Benefits**: Community contributions, transparency, faster bug fixes
- ⚠️ **Commercial Protection**: Need to protect business model and API keys
- **Hybrid Approach**: Core features open-source, premium features proprietary

### Attribution

All third-party code is properly attributed. See individual files for specific attributions.

### Data Privacy

- User data is encrypted and stored securely
- Compliance with GDPR and data protection regulations
- Users own their data and can export/delete at any time
- No data sold to third parties without explicit consent

### API Key Security

- API keys stored as Supabase secrets (encrypted)
- Never committed to version control
- Rate limiting implemented to prevent abuse

---

## Future Plans

### Phase 1: Mobile App Development
- Native iOS and Android apps using React Native or Capacitor
- Offline-first architecture with sync
- Push notifications for expiry alerts
- Enhanced camera integration for scanning

### Phase 2: Advanced AI Features
- Computer vision for product recognition (no barcode needed)
- Skin condition progress tracking with photo timeline
- Personalized routine scheduling based on skin analysis
- Ingredient trend analysis and recommendations

### Phase 3: Social & Community 
- Share and discover routines from other users
- Review and rate products
- Community forums for skincare discussions
- Expert dermatologist Q&A

### Phase 4: Integrations
- E-commerce integration (buy products in-app)
- Dermatologist appointment booking
- Integration with fitness/health apps
- Smart mirror integration

### Phase 5: Expansion 
- Multi-language support
- Regional product databases
- Hair care and makeup management
- Sustainability tracking (carbon footprint)

---

## Contributors

### Development Team

**[Saravanan Sneha]** - [A0314600X]
- E1504069@u.nus.edu

**[Felicia Farm Li Wen]** - [A0157361E]
- E0035874@u.nus.edu


### Acknowledgments

- NUS IT5007 Course Team
- Supabasee
- Open Beauty Facts for ingredient database
- shadcn/ui for component library

---

## 📊 Software Engineering Highlights

### Code Quality
- **TypeScript**: 100% type-safe codebase
- **Modular Architecture**: Reusable components and utilities
- **Error Handling**: Comprehensive try-catch blocks and user feedback
- **Code Comments**: Function-level documentation
- **Consistent Styling**: Tailwind CSS design system

### Testing & Validation
- Form validation with Zod schemas
- Input sanitization
- Error boundaries for graceful failures
- Cross-browser compatibility

### Performance
- Code splitting with React lazy loading
- Optimized images and assets
- Database query optimization
- Edge function caching

### Security
- Row Level Security (RLS) policies
- SQL injection prevention
- XSS protection
- CSRF tokens
- Secure API key management

---

## License

Copyright © 2025 Yaari. All rights reserved.

*(License to be determined - see Legal Aspects section)*

---

## Thank You

Thank you for checking out Yaari! We're building the future of skincare management, one product at a time.

This project was completed as part of IT5007 – Software Engineering on Application Architecture at the National University of Singapore (NUS).
A special thank you to Prof. Prasanna Karthik Vairam for his guidance and support throughout the course. His insights were instrumental in shaping this project.


---

*Last Updated: November 2025*
