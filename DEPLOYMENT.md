# Deployment Guide

## Recommended setup

Use:

1. Render for the website and backend.
2. Supabase for the production database.
3. Your domain provider for the final custom domain.

This keeps everything simple: one Node app serves the frontend, backend API, admin page, and CSV export.

## Step 1: Create Supabase database

1. Go to Supabase and create a new project.
2. Open SQL Editor.
3. Run the SQL in `database/supabase-schema.sql`.
4. Go to Project Settings, then API.
5. Copy:
   - Project URL
   - Service role key

Important: the service role key is private. Only put it in Render environment variables.

## Step 2: Deploy on Render

1. Push this project to GitHub.
2. In Render, create a new Web Service.
3. Connect the GitHub repository.
4. Render can use `render.yaml`, or you can enter:
   - Build command: leave blank
   - Start command: `npm start`
   - Health check path: `/api/health`
5. Add environment variables:

```bash
NODE_ENV=production
ADMIN_PASSWORD=choose-a-private-admin-password
SUPABASE_URL=your-supabase-project-url
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
SUPABASE_TABLE=registrations
```

## Step 3: Test after deployment

1. Open the public website.
2. Submit a test registration.
3. Open `/admin.html`.
4. Enter the admin password.
5. Confirm the test registration appears.
6. Export CSV.
7. Confirm the same registration exists in Supabase.

## Step 4: Domain setup

1. In Render, open the deployed service.
2. Go to Settings, then Custom Domains.
3. Add your domain.
4. Render will show DNS records.
5. Add those DNS records wherever you bought the domain.
6. Wait for SSL to become active.

## Launch checklist

1. Confirm final venue text.
2. Confirm event start time.
3. Confirm WhatsApp number is correct.
4. Confirm admin password is private.
5. Submit one test registration.
6. Export CSV.
7. Delete the test registration from Supabase if needed.
