import React, { useState, useMemo } from 'react';
import './InterviewSystem.css';
import Sidebar from '../../components/Sidebar';
import Topbar from '../../components/Topbar';
import { Calendar, Sparkles, Target, Zap, BookOpen, BarChart3, ChevronRight } from 'lucide-react';

const InterviewSystem = ({ user, onLogout }) => {
  const displayName = useMemo(() => {
    return user?.name || user?.username || 'Student';
  }, [user]);

  const [selectedCard, setSelectedCard] = useState(null);

  const cards = [
    {
      id: 'scheduler',
      title: 'Interview Scheduler',
      description: 'Schedule and manage your interview rounds',
      icon: Calendar,
      color: 'bg-indigo-600',
      stats: '2 Upcoming',
    },
    {
      id: 'prep',
      title: 'Interview Prep',
      description: 'Practice with real interview questions',
      icon: Sparkles,
      color: 'bg-purple-600',
      stats: '120+ Questions',
    },
    {
      id: 'mock',
      title: 'Mock Interviews',
      description: 'Take AI-powered mock interviews',
      icon: Target,
      color: 'bg-blue-600',
      stats: '5 Completed',
    },
    {
      id: 'analytics',
      title: 'Analytics & Score',
      description: 'Track your interview performance',
      icon: BarChart3,
      color: 'bg-green-600',
      stats: '78% Avg Score',
    },
    {
      id: 'resources',
      title: 'Learning Resources',
      description: 'Access study materials and guides',
      icon: BookOpen,
      color: 'bg-orange-600',
      stats: '50+ Resources',
    },
  ];

  return (
    <div className="dashboard">
      <Sidebar onLogout={onLogout} user={user} />
      <main className="content">
        <Topbar username={displayName} onLogout={onLogout} user={user} />
        
        <div className="interview-system-container">
          <div className="system-header">
            <h1>Interview Preparation System</h1>
            <p>Master interviews with AI-powered practice and analytics</p>
          </div>

          <div className="cards-grid">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  className="system-card"
                  onClick={() => setSelectedCard(card.id)}
                >
                  <div className={`card-icon ${card.color}`}>
                    <Icon size={32} />
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                  <div className="card-stats">
                    <span>{card.stats}</span>
                  </div>
                  <button className="card-btn">
                    Explore <ChevronRight size={16} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="quick-stats">
            <div className="stat">
              <div className="stat-number">7</div>
              <div className="stat-label">Day Streak</div>
            </div>
            <div className="stat">
              <div className="stat-number">15</div>
              <div className="stat-label">Interviews Completed</div>
            </div>
            <div className="stat">
              <div className="stat-number">82%</div>
              <div className="stat-label">Average Score</div>
            </div>
            <div className="stat">
              <div className="stat-number">120</div>
              <div className="stat-label">Questions Practiced</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default InterviewSystem;
