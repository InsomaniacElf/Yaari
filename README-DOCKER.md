# Docker Setup Guide

## Prerequisites
- Docker and Docker Compose installed
- Your own Supabase account and project

## Switch to Your Supabase Account

1. **Create a Supabase Project**
   - Go to https://supabase.com
   - Create a new project
   - Note your project URL and anon key

2. **Run Migrations**
   - Copy all SQL from `supabase/migrations/` 
   - Execute in your Supabase SQL Editor

3. **Set Up Environment Variables**
   - Create `.env.local` file:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key
   VITE_SUPABASE_PROJECT_ID=your-project-id
   ```

4. **Deploy Edge Functions** (if using)
   - Install Supabase CLI: `npm install -g supabase`
   - Link project: `supabase link --project-ref your-project-ref`
   - Deploy: `supabase functions deploy`

## Running with Docker

### Development Mode (Hot Reload)
```bash
# Start development server
docker-compose -f docker-dev.yml up

# Access at http://localhost:5173
```

### Production Build
```bash
# Build and run production
docker-compose up --build

# Access at http://localhost:3000
```

### Useful Commands
```bash
# Stop containers
docker-compose down

# View logs
docker-compose logs -f

# Rebuild
docker-compose up --build
```

## Notes
- The app requires Supabase to be configured
- Edge functions run on Supabase servers, not in Docker
- For local Supabase, use `supabase start` (requires Supabase CLI)
