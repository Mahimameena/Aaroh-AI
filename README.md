# Aaroh AI - Personalized Learning Platform

A comprehensive AI-powered learning platform designed specifically for Tier 2 and Tier 3 college students in India. The platform provides personalized learning roadmaps, unified content access, and mock interview preparation.

## Features

### 🎯 Core Features
- **Smart Onboarding**: Diagnostic assessment to understand student's current level
- **AI-Powered Roadmaps**: Personalized learning paths based on assessment results
- **Unified Content Hub**: Videos, PDFs, articles, quizzes, and projects in one place
- **Adaptive Learning**: Content recommendations that improve based on user feedback
- **Mock Interviews**: AI-generated interview questions based on resume and skills
- **Progress Tracking**: Detailed analytics and learning streak monitoring

### 🚀 Key Capabilities
- **Multi-Domain Support**: Engineering, Management, Science, Commerce, Arts
- **Feedback Loop**: Continuous improvement of recommendations based on user interactions
- **Resume Analysis**: Skills extraction and gap identification
- **Career Goal Alignment**: Content curation based on placement, higher studies, etc.
- **Mobile-First Design**: Optimized for students in smaller cities

## Technology Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Multer** for file uploads
- **OpenAI API** for AI features

### Frontend
- **React 18** with functional components
- **Material-UI (MUI)** for design system
- **React Router** for navigation
- **React Query** for data fetching
- **Axios** for HTTP requests
- **React Hook Form** for form handling

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd aaroh-ai-platform
```

### 2. Install Dependencies
```bash
# Install server dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

### 3. Environment Configuration
Create a `.env` file in the root directory:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/aaroh-ai
JWT_SECRET=your-super-secret-jwt-key
OPENAI_API_KEY=your-openai-api-key
```

### 4. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# For local MongoDB
mongod

# Or use MongoDB Atlas cloud connection
```

### 5. Run the Application
```bash
# Development mode (runs both server and client)
npm run dev

# Or run separately
npm run server  # Backend only
npm run client  # Frontend only
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Project Structure

```
aaroh-ai-platform/
├── server/                 # Backend application
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API routes
│   ├── middleware/        # Custom middleware
│   ├── data/             # Sample data and seeders
│   └── index.js          # Server entry point
├── client/                # Frontend React application
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── contexts/     # React contexts
│   │   └── App.js        # Main app component
│   └── public/           # Static assets
├── package.json          # Root package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Token verification

### Assessment
- `GET /api/assessment/domain/:domain` - Get assessment for domain
- `POST /api/assessment/submit` - Submit assessment answers
- `GET /api/assessment/history` - Get user's assessment history

### Roadmap
- `POST /api/roadmap/generate` - Generate personalized roadmap
- `GET /api/roadmap/current` - Get current active roadmap
- `POST /api/roadmap/progress` - Update learning progress
- `POST /api/roadmap/feedback` - Submit content feedback

### Content
- `GET /api/content/:id` - Get specific content
- `POST /api/content/:id/interaction` - Update content interaction
- `GET /api/content/user/bookmarks` - Get bookmarked content
- `GET /api/content/search/:query` - Search content

### Interview
- `POST /api/interview/generate` - Generate mock interview questions
- `POST /api/interview/submit` - Submit interview answers
- `GET /api/interview/history` - Get interview history

### User
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `POST /api/user/resume` - Upload resume
- `GET /api/user/dashboard` - Get dashboard data

## Key Features Implementation

### 1. Personalized Assessment
- Domain-specific questions (Engineering, Management, etc.)
- Skill gap analysis
- Difficulty level determination
- Learning preference identification

### 2. AI-Powered Roadmap Generation
- Content prioritization based on weak areas
- User preference consideration
- Adaptive content sequencing
- Feedback-driven improvements

### 3. Content Interaction Tracking
- Progress monitoring
- Time spent tracking
- Rating and feedback collection
- Bookmark and note-taking

### 4. Mock Interview System
- Resume-based question generation
- Domain and skill-specific questions
- Performance evaluation
- Improvement recommendations

## Sample Data

The platform includes sample data for:
- Engineering assessment questions
- Computer Science learning content
- Various content types (videos, PDFs, quizzes, projects)

## Deployment

### Production Build
```bash
# Build client
cd client
npm run build

# Start production server
cd ..
npm start
```

### Environment Variables for Production
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/aaroh-ai
JWT_SECRET=your-production-jwt-secret
OPENAI_API_KEY=your-openai-api-key
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Future Enhancements

- [ ] Multi-language support
- [ ] Advanced AI recommendations using machine learning
- [ ] Peer-to-peer learning features
- [ ] Integration with college placement systems
- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] Gamification features
- [ ] Live mentoring sessions

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Aaroh AI** - Empowering Tier 2 & 3 students with personalized learning and career preparation.