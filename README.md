# E-Business Card

A full-stack digital business card application with web and mobile versions. Create professional profiles, design customizable e-cards, generate QR codes, and share in multiple formats.

## Features

- **User Management**: Registration, login, JWT authentication
- **Profile Creation**: Professional profiles with contact info, bio, and avatar
- **Card Designer**: Customizable templates, colors, and social links
- **QR Code Generation**: Scannable codes linking to public card URLs
- **Export Options**: PDF, PNG, HTML, and vCard formats
- **Cross-Platform**: React web app and React Native mobile app
- **Public Sharing**: Shareable card URLs with view tracking

## Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: PostgreSQL with SQLAlchemy ORM
- **Authentication**: JWT tokens with password hashing
- **Export**: WeasyPrint for PDF/PNG generation
- **QR Codes**: Python qrcode library

### Web Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **State Management**: Zustand
- **Data Fetching**: TanStack React Query
- **Routing**: React Router v6

### Mobile App
- **Framework**: React Native with Expo
- **Navigation**: React Navigation
- **State Management**: Zustand
- **Data Fetching**: TanStack React Query

## Project Structure

```
e-business-card/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── api/v1/         # API routes
│   │   ├── core/           # Config, database, security
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic schemas
│   │   └── services/       # Business logic
│   └── requirements.txt
├── web/                     # React web frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── layouts/        # Page layouts
│   │   ├── pages/          # Route pages
│   │   ├── lib/            # Utilities and API
│   │   └── stores/         # Zustand stores
│   └── package.json
└── mobile/                  # React Native mobile app
    ├── src/
    │   ├── screens/        # App screens
    │   ├── lib/            # API client
    │   └── stores/         # Zustand stores
    └── package.json
```

## Getting Started

### Prerequisites
- Python 3.9+
- Node.js 18+
- PostgreSQL 14+

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# Run the server
uvicorn app.main:app --reload
```

### Web Frontend Setup

```bash
cd web

# Install dependencies
npm install

# Start development server
npm run dev
```

### Mobile App Setup

```bash
cd mobile

# Install dependencies
npm install

# Start Expo
npx expo start
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `GET /api/v1/auth/me` - Get current user

### Profiles
- `GET /api/v1/profiles` - List profiles
- `POST /api/v1/profiles` - Create profile
- `GET /api/v1/profiles/{id}` - Get profile
- `PUT /api/v1/profiles/{id}` - Update profile
- `DELETE /api/v1/profiles/{id}` - Delete profile

### Cards
- `GET /api/v1/cards` - List cards
- `POST /api/v1/cards` - Create card
- `GET /api/v1/cards/{id}` - Get card
- `PUT /api/v1/cards/{id}` - Update card
- `DELETE /api/v1/cards/{id}` - Delete card
- `GET /api/v1/cards/public/{slug}` - View public card

### Export
- `GET /api/v1/export/qr/{card_id}` - Generate QR code
- `GET /api/v1/export/pdf/{card_id}` - Export as PDF
- `GET /api/v1/export/png/{card_id}` - Export as PNG
- `GET /api/v1/export/vcard/{slug}` - Export as vCard

## Environment Variables

```env
DATABASE_URL=postgresql://user:password@localhost:5432/ebusinesscard
SECRET_KEY=your-secret-key
PUBLIC_URL=http://localhost:3000
```

## License

MIT License
