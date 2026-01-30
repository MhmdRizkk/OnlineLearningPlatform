# Online Learning Platform

A full-stack web application for online course delivery, built with React and ASP.NET Core. The platform supports course creation, lesson management, quiz assessment, progress tracking, and certificate generation with role-based access for students and instructors.

---

## Key Features

### Student Features
- Browse and search published courses with filtering by category and difficulty
- Enroll in courses and track learning progress
- View lessons with sequential navigation
- Take timed quizzes with automatic scoring
- Mark lessons as completed
- Resume learning from last accessed lesson
- Download PDF certificates upon course completion

### Instructor Features
- Create and manage courses (draft/published states)
- Add, edit, and order lessons within courses
- Create quizzes with multiple-choice questions
- Set passing scores and time limits for quizzes
- View and manage all owned courses from a dedicated dashboard

### System Features
- JWT-based authentication with refresh token rotation
- Role-based authorization (Student, Instructor, Admin)
- Automatic certificate generation with unique verification codes
- Course progress calculation based on lesson completions and quiz results
- Responsive design with dark mode support

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, React Router v6 |
| UI Framework | Material-UI (MUI) v5 |
| Backend | ASP.NET Core 8 Web API |
| ORM | Entity Framework Core 8 |
| Database | SQL Server |
| Authentication | JWT Bearer Tokens, ASP.NET Core Identity |
| PDF Generation | QuestPDF |

---

## System Architecture

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│                 │  HTTP   │                 │   EF    │                 │
│  React Frontend │ ◄─────► │  ASP.NET Core   │ ◄─────► │   SQL Server    │
│  (Vite + MUI)   │  JSON   │    Web API      │  Core   │    Database     │
│                 │         │                 │         │                 │
└─────────────────┘         └─────────────────┘         └─────────────────┘
        │                           │
        │                           │
        ▼                           ▼
   localStorage              JWT + Identity
   (tokens)                  (auth/roles)
```

### Authentication Flow
1. User submits credentials to `/api/auth/login`
2. Backend validates and returns JWT access token + refresh token
3. Frontend stores tokens in localStorage
4. All API requests include `Authorization: Bearer <token>` header
5. Expired tokens trigger automatic refresh via `/api/auth/refresh`

### Data Flow
- **Courses**: Created by instructors, visible to all when published
- **Lessons**: Ordered content within courses, access requires enrollment
- **Quizzes**: Linked to courses, attempts recorded with scores
- **Certificates**: Generated when all lessons completed and quiz passed

---

## User Roles & Permissions

| Action | Student | Instructor | Admin |
|--------|---------|------------|-------|
| Browse courses | ✓ | ✓ | ✓ |
| Enroll in courses | ✓ | ✗ | ✗ |
| View lessons (enrolled) | ✓ | ✓ | ✓ |
| Mark lessons complete | ✓ | ✗ | ✗ |
| Take quizzes | ✓ | ✗ | ✗ |
| Download certificates | ✓ | ✗ | ✗ |
| Create/edit courses | ✗ | ✓ (own) | ✓ |
| Create/edit lessons | ✗ | ✓ (own) | ✓ |
| Create/edit quizzes | ✗ | ✓ (own) | ✓ |
| Delete courses | ✗ | ✓ (own) | ✓ |

---

## Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- .NET 8 SDK
- SQL Server (LocalDB, Express, or full instance)
- Git

### Backend Setup

```bash
# Navigate to API directory
cd OnlineLearningPlatformReal.API/OnlineLearningPlatformReal.API

# Restore packages
dotnet restore

# Update connection string in appsettings.json
# "ConnectionStrings": {
#   "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=OnlineLearningPlatform;Trusted_Connection=true;"
# }

# Apply database migrations
dotnet ef database update

# Run the API
dotnet run
```

### Frontend Setup

```bash
# Navigate to frontend directory
cd OnlineLearningPlatformFE

# Install dependencies
npm install

# Create .env file (optional - defaults to localhost:5260)
echo "VITE_API_URL=https://localhost:5260" > .env

# Start development server
npm run dev
```

### Environment Variables

**Frontend (.env)**
```
VITE_API_URL=https://localhost:5260
```

**Backend (appsettings.json)**
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "your-connection-string"
  },
  "Jwt": {
    "Key": "your-secret-key-min-32-characters",
    "Issuer": "OnlineLearningPlatform",
    "Audience": "OnlineLearningPlatform",
    "AccessTokenExpirationMinutes": 15,
    "RefreshTokenExpirationDays": 7
  }
}
```

---

## Running the Project

### Development Mode

| Service | Command | URL |
|---------|---------|-----|
| Backend | `dotnet run` | https://localhost:5260 |
| Frontend | `npm run dev` | http://localhost:5173 |
| Swagger | — | https://localhost:5260/swagger |

### Default Ports
- **Frontend**: 5173 (Vite default)
- **Backend**: 5260 (HTTPS), 5259 (HTTP)

---

## Screens & Functionality Overview

### Home Page
- Hero section with platform introduction
- Feature highlights for students and instructors
- Call-to-action for registration

### Courses (`/courses`)
- Grid display of published courses
- Search by title, description, or category
- Filter by category and difficulty level
- Sort by newest, oldest, or title

### Course Details (`/courses/:id`)
- Course information (title, description, duration, difficulty)
- Lesson list with sequential order
- Quiz list with passing requirements
- Enroll button (students) or management options (instructors)
- Progress bar for enrolled students

### Lesson Viewer (`/courses/:courseId/lessons/:lessonId`)
- Lesson content display
- Previous/Next navigation
- Progress indicator dots
- Mark as completed button (students only)
- Video resource links (if available)

### Quizzes (`/quizzes/:id/take`)
- Timed quiz interface with countdown
- Multiple-choice questions
- Submit and view results
- Pass/fail status with score percentage

### Dashboard (`/dashboard`)
- **Students**: Enrolled courses with progress, continue learning buttons, upcoming quizzes
- **Instructors**: Quick access to course management, create course button

### Certificates (`/certificates`)
- List of earned certificates
- Download as PDF
- Verification code display

### Instructor Pages
- **My Courses** (`/instructor/courses`): List, edit, delete owned courses
- **Edit Course** (`/instructor/courses/:id/edit`): Full course editing form
- **Manage Lessons** (`/instructor/courses/:id/lessons`): Add, edit, reorder lessons
- **Manage Quizzes** (`/instructor/courses/:id/quizzes`): Create quizzes, add questions

---

## Security Considerations

### Authentication
- JWT access tokens with short expiration (15 minutes default)
- Refresh tokens with longer expiration (7 days default)
- Automatic token refresh on 401 responses

### Authorization
- Role-based access control via `[Authorize(Roles = "...")]` attributes
- Endpoint-level permission checks
- All sensitive endpoints require authentication

### Ownership Validation
- Instructors can only modify their own courses, lessons, and quizzes
- Course deletion validates `CreatedBy` matches current user
- Update operations include ownership checks before modifications

### Data Protection
- Passwords hashed via ASP.NET Core Identity (PBKDF2)
- SQL injection prevented by Entity Framework parameterized queries
- CORS configured for frontend origin only

---

## Known Limitations / Future Improvements

### Current Limitations
- No file upload for lesson content or course thumbnails (URL-based only)
- No real-time notifications for quiz results or course updates
- Single quiz attempt display (no attempt history view)
- No instructor analytics or student progress reports
- Email verification not implemented

### Planned Improvements
- [ ] File upload service for media content
- [ ] WebSocket integration for real-time updates
- [ ] Comprehensive instructor analytics dashboard
- [ ] Email notifications for enrollment and completion
- [ ] Course ratings and reviews
- [ ] Discussion forums per course
- [ ] Video streaming integration
- [ ] Mobile-responsive quiz interface improvements

---

## API Endpoints Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get tokens |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/change-password` | Change user password |

### Courses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/courses` | List published courses |
| GET | `/api/courses/{id}` | Get course details |
| GET | `/api/courses/my` | Get instructor's courses |
| POST | `/api/courses` | Create course (Instructor) |
| PUT | `/api/courses/{id}` | Update course (Instructor) |
| DELETE | `/api/courses/{id}` | Delete course (Instructor) |
| POST | `/api/courses/{id}/enroll` | Enroll in course (Student) |

### Lessons
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/lessons/course/{courseId}` | List course lessons |
| GET | `/api/lessons/{id}` | Get lesson details |
| POST | `/api/lessons` | Create lesson (Instructor) |
| PUT | `/api/lessons/{id}` | Update lesson (Instructor) |
| DELETE | `/api/lessons/{id}` | Delete lesson (Instructor) |

### Quizzes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/quizzes/course/{courseId}` | List course quizzes |
| GET | `/api/quizzes/{id}` | Get quiz with questions |
| POST | `/api/quizzes` | Create quiz (Instructor) |
| POST | `/api/quizzes/{id}/submit` | Submit quiz attempt (Student) |

### Progress & Certificates
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/progress/my` | Get all course progress |
| GET | `/api/progress/course/{id}` | Get specific course progress |
| POST | `/api/lessoncompletions/{id}/complete` | Mark lesson complete |
| GET | `/api/certificates/my` | Get earned certificates |
| GET | `/api/certificates/{id}/download` | Download certificate PDF |

---

## Project Structure

```
OnlineLearningPlatformFE/
├── src/
│   ├── api/              # API client functions
│   ├── auth/             # Auth context and protected routes
│   ├── components/       # Reusable UI components
│   ├── pages/            # Page components
│   │   └── instructor/   # Instructor-specific pages
│   └── theme/            # MUI theme configuration
├── public/
└── package.json

OnlineLearningPlatformReal.API/
├── Controllers/          # API endpoints
├── Data/                 # DbContext and migrations
├── DTOs/                 # Data transfer objects
├── Models/               # Entity models
├── Services/             # Business logic services
└── Program.cs            # Application entry point
```

---

## License / Disclaimer

This project was developed for academic and portfolio demonstration purposes. It is not intended for production deployment without additional security hardening, testing, and compliance review.

**Not for commercial use without proper licensing of dependencies.**

---

## Contributing

This is a portfolio project. For questions or feedback, please open an issue in the repository.
