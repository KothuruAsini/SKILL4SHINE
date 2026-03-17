// localStorage-based API layer for StudentDashboard
// Simulates backend with network delay

const STORAGE_KEY = "edu_dashboard_v1";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const defaultData = {
  skills: [
    { category: "Technical Depth", score: 0, color: "bg-blue-500" },
    { category: "Soft Skills", score: 0, color: "bg-green-500" },
    { category: "Critical Thinking", score: 0, color: "bg-purple-500" },
    { category: "Interpersonal", score: 0, color: "bg-orange-500" }
  ],
  stats: {
    resumeScore: 0,
    interviewsCount: 0,
    streakDays: 0,
    weakPoints: 0,
    nextInterview: "None scheduled"
  },
  interviewDates: [],
  activities: [
    { id: 1, title: "Master DSA Fundamentals", category: "DSA", time: "2h 30m", status: "pending", completed: false },
    { id: 2, title: "Build Portfolio Project", category: "Portfolio", time: "4h", status: "pending", completed: false },
    { id: 3, title: "System Design Patterns", category: "Design", time: "3h", status: "pending", completed: false },
    { id: 4, title: "Communication Skills", category: "Soft Skills", time: "1h 30m", status: "pending", completed: false }
  ],
  analytics: [
    { month: "Mar", score: 0, communications: 0 },
    { month: "Apr", score: 0, communications: 0 },
    { month: "May", score: 0, communications: 0 },
    { month: "Jun", score: 0, communications: 0 },
    { month: "Jul", score: 0, communications: 0 },
    { month: "Aug", score: 0, communications: 0 },
    { month: "Sep", score: 0, communications: 0 },
    { month: "Oct", score: 0, communications: 0 },
    { month: "Nov", score: 0, communications: 0 },
    { month: "Dec", score: 0, communications: 0 },
    { month: "Jan", score: 0, communications: 0 },
    { month: "Feb", score: 0, communications: 0 }
  ]
};

const getData = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : { ...defaultData };
  } catch (error) {
    console.error("Error reading from localStorage:", error);
    return { ...defaultData };
  }
};

const saveData = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving to localStorage:", error);
  }
};

export const api = {
  async getDashboardData(user) {
    await delay(300);
    const data = getData();

    try {
      const username = user?.username;
      if (username) {
        const API_BASE = window.__API_BASE__ || "http://localhost:8000";
        const response = await fetch(
          `${API_BASE}/auth/api/scheduler/list/?username=${encodeURIComponent(username)}&status=all`
        );

        if (response.ok) {
          const payload = await response.json();
          const interviews = Array.isArray(payload?.scheduledInterviews) ? payload.scheduledInterviews : [];

          const sorted = interviews
            .map((item) => ({
              date: item.scheduledDate,
              time: item.scheduledTime,
              company: item.title || item.jobRole || "Interview",
              dateTime: new Date(`${item.scheduledDate}T${item.scheduledTime || "00:00"}`)
            }))
            .filter((item) => !Number.isNaN(item.dateTime.getTime()))
            .sort((a, b) => a.dateTime - b.dateTime);

          const now = new Date();
          const upcoming = sorted.find((item) => item.dateTime >= now) || null;

          data.stats.nextInterview = upcoming
            ? `${upcoming.company} • ${upcoming.date}${upcoming.time ? `, ${upcoming.time}` : ""}`
            : "None scheduled";

          data.interviewDates = sorted.slice(0, 5).map((item) => `${item.date} ${item.time || ""}`.trim());
          saveData(data);
        }
      }
    } catch (error) {
      console.error("Error fetching scheduled interviews for dashboard:", error);
    }

    return data;
  },

  async updateSkill(category, newScore) {
    await delay(200);
    const data = getData();
    const skill = data.skills.find((s) => s.category === category);
    if (skill) {
      skill.score = Math.min(100, Math.max(0, newScore));
      saveData(data);
    }
    return data;
  },

  async completeActivity(activityId) {
    await delay(150);
    const data = getData();
    const activity = data.activities.find((a) => a.id === activityId);
    if (activity) {
      activity.completed = true;
      activity.status = "completed";
      saveData(data);
    }
    return data;
  },

  async updateStats(updates) {
    await delay(200);
    const data = getData();
    data.stats = { ...data.stats, ...updates };
    saveData(data);
    return data;
  },

  async resetData() {
    await delay(300);
    saveData({ ...defaultData });
    return { ...defaultData };
  }
};
