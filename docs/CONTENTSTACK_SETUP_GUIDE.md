# Contentstack Setup Guide - Fitness ProConnect

This guide will help you create the necessary content types and entries in Contentstack for your session booking system.

## 📋 Content Types to Create

### 1. **Trainer Content Type**

**Content Type ID:** `trainer`

**Fields:**
```
- Title (Single Line Text) - Required
- Name (Single Line Text) - Required
- Professional Title (Single Line Text) - e.g., "Certified Personal Trainer"
- Bio (Multi Line Text) - Required
- Profile Photo (File - Image only) - Required
- Email (Single Line Text) - Required
- Phone (Single Line Text)
- Specialities (Multiple Values - Single Line Text)
- Certifications (Multiple Values - Single Line Text)
- Experience Years (Number) - Required
- Rating (Number) - Min: 1, Max: 5, Decimals: 1
- Review Count (Number) - Default: 0
- Price Per Session (Number) - Required
- Location (Group)
  └── City (Single Line Text) - Required
  └── State (Single Line Text) - Required
  └── Zip Code (Single Line Text)
  └── Latitude (Number)
  └── Longitude (Number)
- Availability (Group)
  └── Monday (Multiple Values - Single Line Text)
  └── Tuesday (Multiple Values - Single Line Text)
  └── Wednesday (Multiple Values - Single Line Text)
  └── Thursday (Multiple Values - Single Line Text)
  └── Friday (Multiple Values - Single Line Text)
  └── Saturday (Multiple Values - Single Line Text)
  └── Sunday (Multiple Values - Single Line Text)
- Session Types (Multiple Values - Select)
  └── Options: "in-person", "virtual", "group"
- Languages (Multiple Values - Single Line Text)
- Is Featured (Boolean) - Default: false
- Social Media (Group)
  └── Instagram (Single Line Text)
  └── Facebook (Single Line Text)
  └── Website (Single Line Text)
```

### 2. **Header Content Type** (Singleton)

**Content Type ID:** `header`

**Fields:**
```
- Title (Single Line Text) - Required, Default: "Header Content"
- Site Title (Single Line Text) - Required, Default: "Fitness ProConnect"
- Logo Image (File - Image only)
- Navigation Links (Multiple - Group)
  └── Label (Single Line Text) - Required
  └── URL (Single Line Text) - Required
  └── Is External (Boolean) - Default: false
  └── Is Active (Boolean) - Default: true
- CTA Buttons (Multiple - Group)
  └── Label (Single Line Text) - Required
  └── URL (Single Line Text) - Required
  └── Style (Select) - Required
      └── Options: "primary", "outline"
  └── Is External (Boolean) - Default: false
- Show User Avatar (Boolean) - Default: false
- Mobile Menu Enabled (Boolean) - Default: true
```

### 3. **Footer Content Type** (Singleton)

**Content Type ID:** `footer`

**Fields:**
```
- Title (Single Line Text) - Required, Default: "Footer Content"
- Footer Title (Single Line Text) - Required, Default: "Fitness ProConnect"
- Brand Tagline (Multi Line Text) - Required
- Platform Links (Multiple - Group)
  └── Label (Single Line Text) - Required
  └── URL (Single Line Text) - Required
  └── Is External (Boolean) - Default: false
- Copyright Text (Single Line Text) - Required, Default: "© 2024 Fitness ProConnect. All rights reserved."
```

### 4. **Find Trainer Page Content Type** (Singleton)

**Content Type ID:** `find_trainer_page`

**Fields:**
```
- Title (Single Line Text) - Required
- Page Title (Single Line Text) - Default: "Find a Trainer"
- Meta Description (Single Line Text)
- Hero Title (Single Line Text) - Default: "Find Your Perfect Trainer"
- Hero Subtitle (Multi Line Text) - Default: "Connect with certified fitness professionals..."
- Search Placeholder (Single Line Text) - Default: "Search by name, specialty, or location..."
- Results Text (Single Line Text) - Default: "Showing {count} trainers"
- Sort Options (Multiple - Group)
  └── Label (Single Line Text)
  └── Value (Single Line Text)
```

### 5. **Session Booking Content Type**

**Content Type ID:** `session_booking`

**Fields:**
```
- Title (Single Line Text) - Required (Auto-generated: "Booking - {Client Name} - {Date}")
- Booking ID (Single Line Text) - Required, Unique
- Trainer (Reference - Trainer) - Required
- Client Info (Group) - Required
  └── Name (Single Line Text) - Required
  └── Email (Single Line Text) - Required
  └── Phone (Single Line Text) - Required
  └── Goals (Multi Line Text)
  └── Experience (Select)
      └── Options: "beginner", "intermediate", "advanced"
- Session Details (Group) - Required
  └── Session Type (Select) - Required
      └── Options: "in-person", "virtual", "group"
  └── Date (Date) - Required
  └── Time (Single Line Text) - Required
  └── Duration (Number) - Required (minutes)
  └── Price (Number) - Required
  └── Location (Single Line Text)
- Booking Status (Select) - Required, Default: "pending"
  └── Options: "pending", "confirmed", "cancelled", "completed"
- Payment Status (Select) - Required, Default: "pending"
  └── Options: "pending", "paid", "refunded"
- Notes (Multi Line Text)
- Calendar Invite Sent (Boolean) - Default: false
- Confirmation Email Sent (Boolean) - Default: false
- Reminder Sent (Boolean) - Default: false
- Created By Automation (Boolean) - Default: false
```

### 6. **Email Template Content Type**

**Content Type ID:** `email_template`

**Fields:**
```
- Title (Single Line Text) - Required
- Template Name (Single Line Text) - Required, Unique
- Template Type (Select) - Required
  └── Options: "booking_confirmation", "reminder", "cancellation", "welcome"
- Subject Line (Single Line Text) - Required
- Email Body (Rich Text Editor) - Required
- Variables (Multiple Values - Single Line Text)
- Sender Email (Single Line Text) - Required
- Sender Name (Single Line Text) - Required
- Is Active (Boolean) - Default: true
```

### 7. **Calendar Event Content Type**

**Content Type ID:** `calendar_event`

**Fields:**
```
- Title (Single Line Text) - Required
- Event ID (Single Line Text) - Required, Unique
- Session Booking (Reference - Session Booking) - Required
- Event Title (Single Line Text) - Required
- Event Description (Multi Line Text)
- Start Datetime (Date) - Required
- End Datetime (Date) - Required
- Location (Single Line Text)
- Attendees (Multiple Values - Single Line Text)
- Meeting Link (Single Line Text)
- Calendar Platform (Select)
  └── Options: "google", "outlook", "ical"
- Event Created (Boolean) - Default: false
- Invites Sent (Boolean) - Default: false
```

## 📝 Example Entries to Create

### Example Trainer Entries

**Trainer 1: Marcus Johnson**
```json
{
  "title": "Marcus Johnson",
  "name": "Marcus Johnson",
  "professional_title": "Certified Personal Trainer & Strength Coach",
  "bio": "With over 8 years of experience in the fitness industry, I specialize in helping clients build strength, muscle mass, and confidence. My approach combines evidence-based training methods with personalized nutrition guidance to deliver sustainable results. I believe fitness should be challenging yet enjoyable, and I'm committed to supporting you every step of your journey.",
  "profile_photo": "[Upload trainer photo]",
  "email": "marcus@fitnessproconnect.com",
  "phone": "+1-555-0123",
  "specialities": ["Weight Training", "Muscle Building", "Strength Training", "Nutrition Planning"],
  "certifications": ["NASM-CPT", "ACSM Certified Personal Trainer", "Precision Nutrition Level 1"],
  "experience_years": 8,
  "rating": 4.9,
  "review_count": 127,
  "price_per_session": 75,
  "location": {
    "city": "San Francisco",
    "state": "CA",
    "zip_code": "94102",
    "latitude": 37.7749,
    "longitude": -122.4194
  },
  "availability": {
    "monday": ["09:00", "18:00"],
    "tuesday": ["09:00", "18:00"],
    "wednesday": ["09:00", "18:00"],
    "thursday": ["09:00", "18:00"],
    "friday": ["09:00", "18:00"],
    "saturday": ["08:00", "16:00"]
  },
  "session_types": ["in-person", "virtual"],
  "languages": ["English", "Spanish"],
  "is_featured": true,
  "social_media": {
    "instagram": "@marcusfitness",
    "facebook": "https://facebook.com/marcusfitness",
    "website": "https://marcuspt.com"
  }
}
```

**Trainer 2: Sarah Mitchell**
```json
{
  "title": "Sarah Mitchell",
  "name": "Sarah Mitchell",
  "professional_title": "Yoga & Pilates Instructor",
  "bio": "Expert in mindfulness and flexibility training with holistic approach. I've been teaching yoga and Pilates for over 6 years, helping clients improve their flexibility, balance, and mental well-being. My classes focus on proper alignment, breath work, and creating a peaceful mind-body connection.",
  "profile_photo": "[Upload trainer photo]",
  "email": "sarah@fitnessproconnect.com",
  "phone": "+1-555-0124",
  "specialities": ["Yoga", "Pilates", "Mindfulness", "Flexibility Training"],
  "certifications": ["RYT-500", "Pilates Method Alliance", "Meditation Teacher Training"],
  "experience_years": 6,
  "rating": 4.8,
  "review_count": 89,
  "price_per_session": 60,
  "location": {
    "city": "Los Angeles",
    "state": "CA",
    "zip_code": "90210"
  },
  "availability": {
    "monday": ["07:00", "19:00"],
    "tuesday": ["07:00", "19:00"],
    "wednesday": ["07:00", "19:00"],
    "thursday": ["07:00", "19:00"],
    "friday": ["07:00", "19:00"],
    "saturday": ["08:00", "17:00"]
  },
  "session_types": ["in-person", "virtual"],
  "languages": ["English"],
  "is_featured": true,
  "social_media": {
    "instagram": "@sarahyoga",
    "website": "https://sarahmindfulness.com"
  }
}
```

### Example Header Content Entry

```json
{
  "title": "Header Content",
  "site_title": "Fitness ProConnect",
  "logo_image": null,
  "navigation_links": [
    {
      "label": "Home",
      "url": "/",
      "is_external": false,
      "is_active": true
    },
    {
      "label": "Find a Trainer",
      "url": "/find-trainer",
      "is_external": false,
      "is_active": true
    },
    {
      "label": "Fitness Content",
      "url": "/fitness-content",
      "is_external": false,
      "is_active": true
    },
    {
      "label": "Help Center",
      "url": "https://help.fitnessproconnect.com",
      "is_external": true,
      "is_active": true
    }
  ],
  "cta_buttons": [
    {
      "label": "Sign In",
      "url": "/login",
      "style": "outline",
      "is_external": false
    },
    {
      "label": "Get Started",
      "url": "/find-trainer",
      "style": "primary",
      "is_external": false
    }
  ],
  "show_user_avatar": false,
  "mobile_menu_enabled": true
}
```

### Example Footer Content Entry

```json
{
  "title": "Footer Content",
  "footer_title": "Fitness ProConnect",
  "brand_tagline": "Connecting fitness enthusiasts with professional trainers worldwide.",
  "platform_links": [
    {
      "label": "Find a Trainer",
      "url": "/find-trainer",
      "is_external": false
    },
    {
      "label": "Fitness Content",
      "url": "/fitness-content",
      "is_external": false
    },
    {
      "label": "Help Center",
      "url": "/help",
      "is_external": false
    },
    {
      "label": "Contact Us",
      "url": "/contact",
      "is_external": false
    },
    {
      "label": "FAQ",
      "url": "/faq",
      "is_external": false
    },
    {
      "label": "Privacy Policy",
      "url": "/privacy",
      "is_external": false
    }
  ],
  "copyright_text": "© 2024 Fitness ProConnect. All rights reserved."
}
```

### Example Find Trainer Page Entry

```json
{
  "title": "Find a Trainer Page",
  "page_title": "Find a Trainer",
  "meta_description": "Connect with certified fitness professionals who can help you achieve your goals",
  "hero_title": "Find Your Perfect Trainer",
  "hero_subtitle": "Connect with certified fitness professionals who can help you achieve your goals",
  "search_placeholder": "Search by name, specialty, or location...",
  "results_text": "Showing {count} trainers",
  "sort_options": [
    {
      "label": "Rating",
      "value": "rating"
    },
    {
      "label": "Price: Low to High",
      "value": "price_low"
    },
    {
      "label": "Price: High to Low",
      "value": "price_high"
    },
    {
      "label": "Experience",
      "value": "experience"
    }
  ]
}
```

### Example Email Templates

**Booking Confirmation Template**
```json
{
  "title": "Booking Confirmation Email",
  "template_name": "booking_confirmation",
  "template_type": "booking_confirmation",
  "subject_line": "Session Confirmed with {trainer_name} - {session_date}",
  "email_body": "Hi {client_name},\n\nGreat news! Your training session has been confirmed.\n\nSession Details:\n- Trainer: {trainer_name}\n- Date & Time: {session_date} at {session_time}\n- Duration: {duration} minutes\n- Session Type: {session_type}\n- Price: ${price}\n\nLocation: {location}\n\nWhat to bring:\n- Water bottle\n- Towel\n- Comfortable workout clothes\n\nYour trainer will contact you 24 hours before the session with any additional details.\n\nLooking forward to your session!\n\nBest regards,\nFitness ProConnect Team",
  "variables": ["{client_name}", "{trainer_name}", "{session_date}", "{session_time}", "{duration}", "{session_type}", "{price}", "{location}"],
  "sender_email": "bookings@fitnessproconnect.com",
  "sender_name": "Fitness ProConnect",
  "is_active": true
}
```

**Session Reminder Template**
```json
{
  "title": "Session Reminder Email",
  "template_name": "session_reminder",
  "template_type": "reminder",
  "subject_line": "Reminder: Training Session Tomorrow with {trainer_name}",
  "email_body": "Hi {client_name},\n\nThis is a friendly reminder about your upcoming training session:\n\nTomorrow at {session_time}\nTrainer: {trainer_name}\nLocation: {location}\n\nPlease arrive 5-10 minutes early and bring:\n- Water bottle\n- Towel\n- Any specific equipment mentioned by your trainer\n\nIf you need to reschedule, please contact us at least 24 hours in advance.\n\nSee you tomorrow!\n\nBest regards,\nFitness ProConnect Team",
  "variables": ["{client_name}", "{trainer_name}", "{session_time}", "{location}"],
  "sender_email": "reminders@fitnessproconnect.com",
  "sender_name": "Fitness ProConnect",
  "is_active": true
}
```

## 🔧 Setup Steps

1. **Create Content Types**: Go to your Contentstack stack and create each content type with the fields specified above.

2. **Add Example Entries**: Create the example entries provided to test your system.

3. **Set Up Automation**: Use Contentstack's Automation Hub to:
   - Trigger email sends when new bookings are created
   - Generate calendar events automatically
   - Send reminder emails 24 hours before sessions

4. **Configure Webhooks**: Set up webhooks to sync booking data with your application.

5. **Test the Flow**: Use your application to book a session and verify the automation works.

## 🎯 Automation Triggers

Set up these automation rules in Contentstack:

1. **On Session Booking Created**:
   - Send booking confirmation email
   - Create calendar event
   - Generate meeting link (for virtual sessions)

2. **24 Hours Before Session**:
   - Send reminder email to client
   - Send reminder email to trainer

3. **On Session Completion**:
   - Send follow-up email
   - Request rating/review

This setup will provide a complete automated booking and communication system for your fitness platform! 