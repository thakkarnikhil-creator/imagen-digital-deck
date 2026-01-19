# 🚀 LinkedIn Job Auto-Apply Application

A full-stack automated job application system that continuously searches LinkedIn for job openings and automatically applies when there's a match with your preferences.

## ✨ Features

- **Automated Job Search**: Continuously scrapes LinkedIn for new job postings
- **Smart Matching Algorithm**: Matches jobs based on your preferences (title, location, experience, keywords)
- **Auto-Apply**: Automatically applies to "Easy Apply" jobs that match your criteria
- **Application Tracking**: Track all your applications in one place
- **Match Scoring**: See how well each job matches your preferences (0-100%)
- **Daily Limits**: Configure daily application limits to avoid spamming
- **Resume Management**: Upload and manage your resume
- **LinkedIn Integration**: Secure LinkedIn credential storage for automation
- **Real-time Dashboard**: Monitor applications, matches, and statistics

## 🛠 Tech Stack

### Backend
- **Node.js** + **Express** - REST API
- **MongoDB** - Database for users, jobs, and applications
- **Puppeteer** - LinkedIn scraping and automation
- **Bull** + **Redis** - Background job queue processing
- **JWT** - Authentication
- **Cron Jobs** - Scheduled job searches

### Frontend
- **React** + **Vite** - Modern React setup
- **TailwindCSS** - Styling
- **React Router** - Navigation
- **Zustand** - State management
- **React Hook Form** - Form handling
- **Axios** - API requests

## 📦 Installation

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- Redis (local or cloud)
- LinkedIn account

### Local Development Setup

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd linkedin-job-auto-apply
```

2. **Install dependencies**
```bash
# Install root dependencies
npm install

# Install client dependencies
cd client && npm install && cd ..
```

3. **Configure environment variables**

Create `.env` file in the root directory:
```bash
cp .env.example .env
```

Edit `.env` with your credentials:
```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/linkedin-jobs
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/linkedin-jobs

# JWT Secret (generate a random string)
JWT_SECRET=your-super-secret-jwt-key-change-this

# Redis
REDIS_URL=redis://localhost:6379

# Server Config
PORT=5000
NODE_ENV=development

# LinkedIn Credentials (for automation)
LINKEDIN_EMAIL=your-linkedin-email@example.com
LINKEDIN_PASSWORD=your-linkedin-password

# Frontend URL
CLIENT_URL=http://localhost:5173

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_DIR=./uploads
```

Create `client/.env`:
```bash
VITE_API_URL=http://localhost:5000/api
```

4. **Start MongoDB and Redis**

If using Docker:
```bash
# MongoDB
docker run -d -p 27017:27017 --name mongodb mongo:7

# Redis
docker run -d -p 6379:6379 --name redis redis:7-alpine
```

Or install locally:
- MongoDB: https://docs.mongodb.com/manual/installation/
- Redis: https://redis.io/docs/getting-started/

5. **Run the application**
```bash
# Development mode (runs both frontend and backend)
npm run dev

# Or run separately:
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

6. **Access the application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## 🚀 Deployment

### Option 1: Docker Compose (Easiest)

```bash
# Update docker-compose.yml with your credentials
docker-compose up -d
```

### Option 2: Railway (Backend)

1. Create account at https://railway.app
2. Create new project from GitHub
3. Add MongoDB and Redis plugins
4. Set environment variables
5. Deploy!

Railway will automatically detect `railway.json` and deploy.

### Option 3: Render (Backend)

1. Create account at https://render.com
2. Create new Web Service from GitHub
3. Render will detect `render.yaml`
4. Add environment variables
5. Deploy!

### Frontend Deployment: Vercel

1. Create account at https://vercel.com
2. Import your GitHub repository
3. Set build settings:
   - Build Command: `cd client && npm install && npm run build`
   - Output Directory: `client/dist`
4. Add environment variable:
   - `VITE_API_URL`: Your backend API URL
5. Deploy!

### Frontend Deployment: Netlify

```bash
cd client
npm run build
# Upload 'dist' folder to Netlify
```

## 📊 Data Storage Recommendations

### Database: MongoDB
**Recommended**: MongoDB Atlas (Free Tier)
- Sign up: https://www.mongodb.com/cloud/atlas/register
- Create free M0 cluster (512 MB storage)
- Get connection string
- Update `MONGODB_URI` in `.env`

**Alternative**:
- Railway MongoDB plugin
- Render MongoDB
- Self-hosted MongoDB

### Queue/Cache: Redis
**Recommended**: Railway Redis or Upstash
- Railway: Add Redis plugin (free 100MB)
- Upstash: https://upstash.com (free tier available)

### File Storage: Local or S3
- **Development**: Local filesystem (`./uploads`)
- **Production**: AWS S3, Cloudinary, or similar

## 🔧 Configuration

### Job Preferences

Set your preferences in the app:
- **Job Titles**: Software Engineer, Full Stack Developer
- **Locations**: San Francisco, New York, Remote
- **Remote Only**: Toggle on/off
- **Experience Levels**: Entry, Mid-Senior, etc.
- **Employment Types**: Full-time, Contract, etc.
- **Keywords**: React, Node.js, AWS (must have)
- **Excluded Keywords**: PHP, Management (avoid)
- **Auto-Apply**: Enable/disable automatic applications
- **Daily Limit**: Max applications per day (1-50)

### Matching Algorithm

Jobs are scored 0-100% based on:
- Job title match (25 points)
- Location match (15 points)
- Experience level (15 points)
- Employment type (10 points)
- Keywords (25 points)
- Salary (10 points)

Jobs scoring 60%+ are considered matches.

### Automation Schedule

By default, the system:
- Searches for jobs every 4 hours
- Applies to matched Easy Apply jobs automatically (if enabled)
- Cleans up old jobs daily at midnight

Customize in `server/index.js`:
```javascript
// Change schedule (cron format)
cron.schedule('0 */4 * * *', async () => { ... });
```

## 🔐 Security Considerations

- LinkedIn credentials are stored encrypted
- Use strong JWT secrets in production
- Enable rate limiting on API endpoints
- LinkedIn may detect automation - use responsibly
- Respect LinkedIn's Terms of Service
- Consider using 2FA bypass methods if enabled

## ⚠️ Important Notes

### LinkedIn Terms of Service
This tool automates LinkedIn interactions, which may violate LinkedIn's Terms of Service. Use at your own risk. The authors are not responsible for any account suspensions or other consequences.

### Recommendations:
1. Use a dedicated LinkedIn account for automation
2. Set reasonable daily limits (10-15 applications)
3. Monitor for CAPTCHA challenges
4. Manually verify applications periodically
5. Don't run 24/7 - use reasonable schedules

### Limitations:
- Only works with LinkedIn "Easy Apply" jobs
- May break if LinkedIn updates their UI
- Requires stable internet connection
- Puppeteer needs sufficient resources (RAM, CPU)

## 🐛 Troubleshooting

### Puppeteer Issues
```bash
# Install dependencies (Linux)
sudo apt-get install -y \
  chromium-browser \
  libatk-bridge2.0-0 \
  libcups2 \
  libxcomposite1 \
  libxdamage1
```

### MongoDB Connection Issues
- Check MongoDB is running: `mongosh`
- Verify connection string format
- Check network/firewall settings

### Redis Connection Issues
- Check Redis is running: `redis-cli ping`
- Verify REDIS_URL format

### Application Not Applying
- Check LinkedIn credentials
- Verify Easy Apply is available
- Check daily limit not reached
- Review error messages in applications

## 📝 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/preferences` - Update job preferences
- `POST /api/users/resume` - Upload resume
- `PUT /api/users/linkedin-credentials` - Update LinkedIn credentials

### Jobs
- `POST /api/jobs/search` - Trigger job search
- `GET /api/jobs` - Get all jobs
- `GET /api/jobs/:id` - Get job details
- `GET /api/jobs/matches/me` - Get matched jobs

### Applications
- `GET /api/applications` - Get user's applications
- `GET /api/applications/:id` - Get application details
- `POST /api/applications/:jobId/apply` - Apply to job
- `PUT /api/applications/:id/status` - Update application status
- `DELETE /api/applications/:id` - Delete application

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- Built with modern web technologies
- Puppeteer for browser automation
- LinkedIn for job data
- Open source community

## 📞 Support

For issues or questions:
- Open a GitHub issue
- Check existing issues for solutions
- Review troubleshooting section

---

**Disclaimer**: This tool is for educational purposes. Use responsibly and at your own risk. The authors are not responsible for any consequences of using this tool, including but not limited to LinkedIn account suspensions.

## 🎯 Roadmap

- [ ] Add support for other job platforms (Indeed, Glassdoor)
- [ ] Email notifications for new matches
- [ ] AI-powered cover letter generation
- [ ] Interview scheduler integration
- [ ] Mobile app
- [ ] Chrome extension for manual assistance
- [ ] Advanced analytics and insights
- [ ] Multi-user support for teams

**Happy Job Hunting! 🎉**