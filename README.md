# A Day with Him Registration Platform

This is a complete registration MVP for the A Day with Him event. It includes:

1. A public registration page.
2. A backend API that saves registrations.
3. A private admin page at `/admin.html`.
4. CSV export for planning and follow-up.
5. Local file storage for testing, with optional Supabase storage for production.
6. Render deployment configuration.

## How the app works

The frontend is the page visitors see. It collects the registration details.

The backend is the behind-the-scenes part. It receives the form submission, checks that the required details are valid, then saves the registration.

For local testing, registrations are saved in `data/registrations.json`. For a real launch, use Supabase so registrations are saved safely in an online database.

## Run it locally

1. Open this folder in your code editor.
2. Copy `.env.example` and rename the copy to `.env`.
3. Change `ADMIN_PASSWORD` to a private password.
4. Run:

```bash
npm run dev
```

5. Open `http://localhost:3000`.
6. Test the admin dashboard at `http://localhost:3000/admin.html`.

## Supabase table for production

In Supabase, open the SQL editor and run the file at `database/supabase-schema.sql`.

Then add these environment variables to your hosting provider:

```bash
ADMIN_PASSWORD=your-private-password
SUPABASE_URL=your-supabase-project-url
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
SUPABASE_TABLE=registrations
```

Important beginner mistake to avoid: do not put the Supabase service role key inside frontend code. It belongs only in the hosting environment variables.

## Deploy on Render

Render is the easiest deployment option for this version because it can run the Node backend and static frontend together.

1. Push this folder to GitHub.
2. Go to Render and create a new Web Service.
3. Connect the GitHub repository.
4. Use these settings:
   - Build command: leave blank
   - Start command: `npm start`
   - Environment: Node
5. Add the environment variables from the Supabase section.
6. Deploy.

You can also use the included `render.yaml` file for Render Blueprint deployment.

See `DEPLOYMENT.md` for the full beginner-friendly launch checklist.

After deployment, test:

1. Open the public website.
2. Submit a test registration.
3. Open `/admin.html`.
4. Enter the admin password.
5. Confirm the registration appears.
6. Export CSV and confirm the file downloads.

## Recommended launch improvements

1. Add the real event date, venue, and WhatsApp number.
2. Connect Supabase before promoting the registration link publicly.
3. Add email confirmation through Resend or Mailchimp.
4. Add a simple check-in status for event-day attendance tracking.
