# Fit Eat AI

React + Vite frontend that uses:

- Supabase for auth/database
- USDA FoodData Central API for nutrition lookups
- Supabase Edge Function for FatSecret proxy

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Create a local env file from the template:

```bash
cp .env.example .env.local
```

3. Fill in values in `.env.local`:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

4. Run locally:

```bash
npm run dev
```

## Deploy on Vercel

1. Import this repo in Vercel.
2. Build command: `npm run build`
3. Output directory: `dist`
4. In Project Settings -> Environment Variables, add:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

5. Redeploy after adding vars.

## Supabase Edge Function secrets

USDA and FatSecret credentials are used by Supabase Edge Functions and should be stored in Supabase secrets, not in Vercel frontend vars:

- `USDA_API_KEY`
- `FATSECRET_CLIENT_ID`
- `FATSECRET_CLIENT_SECRET`

Use Supabase CLI to set them before deploying functions:

```bash
supabase secrets set USDA_API_KEY=your-usda-key FATSECRET_CLIENT_ID=your-fatsecret-id FATSECRET_CLIENT_SECRET=your-fatsecret-secret
supabase functions deploy usda-proxy
supabase functions deploy fatsecret-proxy
```
