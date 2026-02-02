
# Travel Memories - Project Walkthrough

I have built the "Travel Memories" website based on the requirements. Here is a summary of what has been implemented.

## implemented Features

### 1. Authentication (`/login`, `/register`)
- **Login/Register**: Users can create an account and log in using Supabase Auth.
- **Validation**: Forms are validated using Zod Schema.
- **Protection**: Routes are protected by Middleware and AuthGuard.

### 2. Trip Management (`/trips`)
- **Trip List**: View all trips with status (Planning, Ongoing, Completed) and summary stats.
- **Create Trip**: Form to add new trips with budget, dates, and destination.
- **Trip Detail**: Detailed view with cover image, countdown/stats, and tabs.

### 3. Itinerary Planning (`/trips/[id]/itinerary`)
- **Timeline View**: Activities grouped by day.
- **Add Activity**: Modal form to add activities (Sightseeing, Dining, etc.) with estimated cost.
- **Visuals**: Icons and colors based on activity type.

### 4. Expense Tracking (`/trips/[id]/expenses`)
- **Expense List**: Detailed list of expenses.
- **Add Expense**: Form to log costs with categories and payer (Anh/Em/Both).
- **Analytics**: Pie chart showing spending distribution by category.
- **Summary**: Total spending vs Budget.

### 5. Media Gallery (`/trips/[id]/media`)
- **Upload**: Upload images/videos to Cloudinary.
- **Gallery**: Grid view of trip memories.
- **Lightbox**: View full-size images and play videos.

### 6. Dashboard (`/dashboard`)
- **Stats**: Total trips, money spent, media count.
- **Charts**: Monthly spending chart.
- **Quick Access**: List of upcoming and recent trips.

## Setup Instructions

1. **Environment Variables**:
   Ensure `.env.local` has the following:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=...
   CLOUDINARY_API_KEY=...
   CLOUDINARY_API_SECRET=...
   ```

2. **Database**:
   Run the SQL script in `supabase/schema.sql` in your Supabase SQL Editor.

3. **Run**:
   ```bash
   npm run dev
   ```

## Next Key Steps
- **Map Integration**: Add Google Maps API key and map components.
- **Real-time**: Enable Supabase Realtime for instant updates.
- **Email**: Setup email templates for sharing trips.
