# Streak Tracking API - Quick Start Guide

Get your streak tracking backend running in **5 minutes**.

## ⚡ 5-Minute Setup

### 1. Clone/Navigate to Project (1 min)

```bash
cd backend/streak-tracking-api
```

### 2. Install Dependencies (2 min)

```bash
npm install
```

### 3. Configure Environment (1 min)

```bash
# Copy example .env
cp .env.example .env

# For local MongoDB (default):
# No changes needed!

# For MongoDB Atlas (cloud):
# Edit .env and update MONGODB_URI
# MONGODB_URI=mongodb+srv://user:pass@cluster...
```

### 4. Start Server (1 min)

```bash
npm run dev
```

Expected output:
```
╔════════════════════════════════════════════════════╗
║     🔥 Streak Tracking API Server Started 🔥      ║
╠════════════════════════════════════════════════════╣
║                                                    ║
║  Server:        http://localhost:8001
║  Environment:   development
║  MongoDB:       mongodb://localhost:27017/...
║                                                    ║
║  API Docs:      http://localhost:8001/api/docs
║  Health Check:  http://localhost:8001/api/streak/health
║                                                    ║
╚════════════════════════════════════════════════════╝
```

## ✅ Verify Installation

```bash
# In another terminal:
curl http://localhost:8001/api/streak/health

# Should respond with:
{
  "success": true,
  "message": "Streak API is healthy",
  "data": {
    "status": "OK",
    "totalUsers": 0
  }
}
```

## 🚀 First API Call

```bash
# Replace USER_ID with any valid MongoDB ObjectId
# Example: 507f1f77bcf86cd799439011

curl -X POST http://localhost:8001/api/streak/507f1f77bcf86cd799439011/check-in \
  -H "Content-Type: application/json" \
  -d '{
    "activityType": "coding",
    "description": "First check-in!"
  }'
```

Response:
```json
{
  "success": true,
  "message": "Activity recorded successfully",
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "date": "2026-02-18",
    "currentStreak": 1,
    "maxStreak": 1,
    "totalDaysCompleted": 1
  }
}
```

## 📖 Common Endpoints

### Health Check
```bash
curl http://localhost:8001/api/streak/health
```

### Mark Activity
```bash
curl -X POST http://localhost:8001/api/streak/:userId/check-in
```

### Get Stats
```bash
curl http://localhost:8001/api/streak/:userId/stats
```

### Get Calendar (Full Year)
```bash
curl "http://localhost:8001/api/streak/:userId/calendar/year?year=2026"
```

### Get Leaderboard
```bash
curl "http://localhost:8001/api/streak/leaderboard?limit=10"
```

## 🛠️ Development Commands

```bash
# Start development server (with auto-reload)
npm run dev

# Start production server
npm start

# Run tests
npm test

# Lint code
npm run lint

# Format code
npm run format
```

## 📋 File Structure

```
streak-tracking-api/
├── models/           → Database schemas
├── controllers/      → API handlers
├── routes/           → Endpoints
├── middleware/       → Validation
├── utils/            → Helper functions
├── server.js         → Main server
├── package.json      → Dependencies
└── .env              → Configuration
```

## 🔗 Integration with Frontend

### React Example

```jsx
// Install axios
npm install axios

// In your React component
import axios from 'axios';
import { useEffect, useState } from 'react';

export function StreakStats({ userId }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      const response = await axios.get(
        `http://localhost:8001/api/streak/${userId}/stats`
      );
      setStats(response.data.data);
    };

    fetchStats();
  }, [userId]);

  if (!stats) return <div>Loading...</div>;

  return (
    <div>
      <h2>Current Streak: {stats.currentStreak} days</h2>
      <p>Max Streak: {stats.maxStreak} days</p>
      <p>Total Days: {stats.totalDaysCompleted}</p>
    </div>
  );
}
```

## 🐛 Troubleshooting

### Error: "connect ECONNREFUSED"

MongoDB not running. Start it:

```bash
# macOS
brew services start mongodb-community

# Windows
# MongoDB should start automatically if installed as service

# Linux
sudo systemctl start mongod
```

### Error: "Port 8001 already in use"

Another app is using the port. Change it:

```bash
# In .env file
PORT=8002
```

### Error: "Invalid date format"

Use ISO 8601 format: `YYYY-MM-DD`

```bash
# ✅ Correct
2026-02-18

# ❌ Wrong
18/02/2026
2026-02-18T10:30:00Z  # Don't include time
```

## 🎯 Next Steps

1. ✅ Server running
2. ✅ First check-in working
3. 📖 Read full [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
4. 🔌 Integrate with frontend
5. 🚀 Deploy to production

## 📚 Detailed Documentation

- **Full API Docs**: See `API_DOCUMENTATION.md` (30+ examples)
- **README**: See `README.md` (setup & deployment)
- **Code Comments**: Check source files for detailed explanations

## 🔗 Useful Links

- [API Documentation](./API_DOCUMENTATION.md)
- [Express.js Guide](https://expressjs.com/)
- [MongoDB Docs](https://docs.mongodb.com/)
- [Mongoose Guide](https://mongoosejs.com/)

## 💡 Pro Tips

1. **Use Postman** to test API endpoints easily
2. **Enable logging** to see all requests: Set `LOG_LEVEL=debug` in .env
3. **Use MongoDB Compass** to view your database visually
4. **Test with cURL** for quick endpoint checks
5. **Read API docs** at `http://localhost:8001/api/docs`

## 🆘 Need Help?

1. Check errors in terminal output
2. Review troubleshooting section above
3. Read API_DOCUMENTATION.md
4. Check source code comments

---

**✅ Ready to roll!** Your streak tracking backend is now running.

**Questions?** Check the documentation or review the code comments.

**Happy coding!** 🚀
