# War & Conflict Relief Management System

A comprehensive full-stack emergency response coordination portal for managing war/conflict regions, refugees, relief camps, aid distribution, emergency requests, volunteers, and NGOs.

## Tech Stack

### Backend
- Node.js + Express.js
- MySQL2 (Database)
- JWT Authentication + bcrypt
- Express Validator (Validation)
- Helmet, CORS, Rate Limiting (Security)

### Frontend
- React 18 + Vite
- TypeScript
- Tailwind CSS
- React Router DOM
- Axios
- Framer Motion (Animations)
- React Icons
- Recharts (Charts)
- React Hot Toast (Notifications)

## Features

- **Authentication**: JWT-based auth with role-based access (Admin, NGO Staff, Volunteer)
- **Dashboard**: Real-time statistics, charts, alerts, and activity feed
- **Conflict Management**: CRUD operations with severity tracking
- **Relief Camps**: Occupancy monitoring with capacity validation
- **Refugees**: Registration with health status tracking
- **Aid Distribution**: Track humanitarian aid deliveries
- **Volunteers**: Workforce management with availability tracking
- **NGOs**: Partner organization registry
- **Emergency Requests**: Priority-based request management
- **Reports**: Comprehensive analytics and summaries
- **Responsive Design**: Mobile, tablet, and desktop optimized

## Database Design (BCNF Normalized)

The database schema is normalized up to Boyce-Codd Normal Form (BCNF) with:
- Proper foreign key relationships
- CHECK constraints for data integrity
- SQL Triggers for business rules
- SQL Views for reporting
- Indexes for performance

## Quick Start

### Prerequisites
- Node.js (v18+)
- MySQL Server

### 1. Database Setup
```bash
# Login to MySQL
mysql -u root -p

# Run schema
source database/schema.sql

# Run triggers
source database/triggers.sql

# Run views
source database/views.sql

# Run seed data
source database/seed.sql
```

### 2. Backend Setup
```bash
cd backend
npm install

# Create .env file with your DB credentials
cp .env.example .env
# Edit .env with your MySQL password

npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Access Application
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@relief.org | password123 |
| NGO Staff | sarah@redcross.org | password123 |
| Volunteer | amina@volunteer.org | password123 |

## Project Structure

```
war-conflict-relief-system/
├── backend/
│   ├── config/         # Database configuration
│   ├── controllers/    # API controllers
│   ├── middleware/     # Auth, validation, error handling
│   ├── models/         # Data models
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── utils/          # Helpers
│   ├── server.js       # Entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── pages/      # Page components
│   │   ├── services/   # API services
│   │   ├── context/    # React context
│   │   ├── types/      # TypeScript types
│   │   ├── utils/      # Utility functions
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
└── database/
    ├── schema.sql      # Database schema
    ├── triggers.sql    # SQL triggers
    ├── views.sql       # SQL views
    └── seed.sql        # Seed data
```

## API Endpoints

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me
- PUT /api/auth/profile

### Entities (All support CRUD + filtering + pagination)
- GET/POST /api/conflicts
- GET/POST /api/camps
- GET/POST /api/refugees
- GET/POST /api/aid
- GET/POST /api/volunteers
- GET/POST /api/ngos
- GET/POST /api/emergency

### Dashboard & Reports
- GET /api/dashboard/stats
- GET /api/dashboard/alerts
- GET /api/dashboard/recent-activity
- GET /api/dashboard/charts
- GET /api/reports/summary

## License

MIT License - Built for educational purposes.
