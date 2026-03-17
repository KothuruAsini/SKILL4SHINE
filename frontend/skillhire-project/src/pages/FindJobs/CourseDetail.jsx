import React, { useState, useEffect } from 'react';
import './CourseDetail.css';

const CourseDetail = ({ courseId, onClose }) => {
  const [course, setCoarse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedMaterial, setExpandedMaterial] = useState(null);
  const [selectedTab, setSelectedTab] = useState('overview');
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchCourseDetail = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/auth/api/courses/${courseId}/detail/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await response.json();
        if (data.status === 'success') {
          setCoarse(data.data);
        }
      } catch (error) {
        console.error('Error fetching course:', error);
      } finally {
        setLoading(false);
      }
    };

    if (courseId) {
      fetchCourseDetail();
    }
  }, [courseId, token]);

  if (loading) {
    return (
      <div className="course-detail-modal">
        <div className="modal-content">
          <div className="loader">Loading course...</div>
        </div>
      </div>
    );
  }

  if (!course) {
    return null;
  }

  const videos = course.materials.filter(m => m.type === 'video');
  const concepts = course.materials.filter(m => m.type === 'concept');

  return (
    <div className="course-detail-modal" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>✕</button>

        <div className="course-header">
          <div className="course-header-bg" style={{ backgroundColor: course.domain?.color || '#6366f1' }}></div>
          <div className="course-info">
            <div className="domain-badge" style={{ backgroundColor: course.domain?.color || '#6366f1' }}>
              {course.domain?.name || 'General'}
            </div>
            <h1>{course.title}</h1>
            <p className="role">{course.role}</p>
            <div className="course-stats">
              <span className="stat">
                <i className="fas fa-clock"></i> {course.duration_hours}h
              </span>
              <span className="stat">
                <i className="fas fa-book"></i> {course.lesson_count} lessons
              </span>
              <span className="stat">
                <i className="fas fa-video"></i> {course.video_count} videos
              </span>
              <span className="stat">
                <i className="fas fa-lightbulb"></i> {course.concept_count} concepts
              </span>
            </div>
          </div>
        </div>

        <div className="tab-navigation">
          <button 
            className={`tab ${selectedTab === 'overview' ? 'active' : ''}`}
            onClick={() => setSelectedTab('overview')}
          >
            Overview
          </button>
          <button 
            className={`tab ${selectedTab === 'materials' ? 'active' : ''}`}
            onClick={() => setSelectedTab('materials')}
          >
            Materials ({course.materials.length})
          </button>
        </div>

        <div className="course-body">
          {selectedTab === 'overview' && (
            <div className="overview-section">
              <h2>About This Course</h2>
              <p>{course.description}</p>

              <div className="course-highlights">
                <h3>What You'll Learn</h3>
                <ul>
                  <li>✓ {course.video_count} comprehensive video lessons covering core concepts</li>
                  <li>✓ {course.concept_count} in-depth theory explanations with real-world examples</li>
                  <li>✓ Code examples and practical implementations</li>
                  <li>✓ Interview-focused content and best practices</li>
                  <li>✓ Progress tracking and learning path guidance</li>
                </ul>
              </div>

              <div className="difficulty-info">
                <h3>Difficulty Level: <span className={`difficulty-${course.difficulty}`}>{course.difficulty.charAt(0).toUpperCase() + course.difficulty.slice(1)}</span></h3>
                <p>This course is designed for {course.difficulty} level learners and covers {course.topic} concepts.</p>
              </div>
            </div>
          )}

          {selectedTab === 'materials' && (
            <div className="materials-section">
              {videos.length > 0 && (
                <div className="materials-group">
                  <h3><i className="fas fa-video"></i> Video Lessons ({videos.length})</h3>
                  <div className="materials-list">
                    {videos.map((video, idx) => (
                      <div key={video.id} className="material-item">
                        <div className="material-header" onClick={() => setExpandedMaterial(expandedMaterial === video.id ? null : video.id)}>
                          <span className="material-number">{video.order}</span>
                          <div className="material-title-info">
                            <h4>{video.title}</h4>
                            <p className="material-meta">
                              <span className="duration"><i className="fas fa-clock"></i> {video.duration_minutes} min</span>
                              <span className="difficulty" style={{ color: getDifficultyColor(video.difficulty) }}>
                                {video.difficulty}
                              </span>
                            </p>
                          </div>
                          <span className="expand-icon">{expandedMaterial === video.id ? '−' : '+'}</span>
                        </div>
                        {expandedMaterial === video.id && (
                          <div className="material-content">
                            <p>{video.description}</p>
                            {video.key_topics && video.key_topics.length > 0 && (
                              <div className="topics-list">
                                <strong>Topics:</strong>
                                <div className="topics">
                                  {video.key_topics.map((topic, i) => (
                                    <span key={i} className="topic-tag">{topic}</span>
                                  ))}
                                </div>
                              </div>
                            )}
                            <a href={video.video_url} target="_blank" rel="noopener noreferrer" className="watch-btn">
                              <i className="fas fa-play-circle"></i> Watch Video
                            </a>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {concepts.length > 0 && (
                <div className="materials-group">
                  <h3><i className="fas fa-lightbulb"></i> Theory Concepts ({concepts.length})</h3>
                  <div className="materials-list">
                    {concepts.map((concept, idx) => (
                      <div key={concept.id} className="material-item concept-item">
                        <div className="material-header" onClick={() => setExpandedMaterial(expandedMaterial === concept.id ? null : concept.id)}>
                          <span className="material-number">{concept.order}</span>
                          <div className="material-title-info">
                            <h4>{concept.title}</h4>
                            <p className="material-meta">
                              <span className="topic">{concept.topic}</span>
                              <span className="importance">
                                <i className="fas fa-star"></i> {concept.importance_score}/10
                              </span>
                            </p>
                          </div>
                          <span className="expand-icon">{expandedMaterial === concept.id ? '−' : '+'}</span>
                        </div>
                        {expandedMaterial === concept.id && (
                          <div className="material-content">
                            <p className="description">{concept.description}</p>
                            
                            {concept.detailed_explanation && (
                              <div className="detailed-section">
                                <strong>Detailed Explanation:</strong>
                                <p>{concept.detailed_explanation}</p>
                              </div>
                            )}

                            {concept.code_example && (
                              <div className="code-section">
                                <strong>Code Example:</strong>
                                <pre><code>{concept.code_example}</code></pre>
                              </div>
                            )}

                            {concept.real_world_examples && concept.real_world_examples.length > 0 && (
                              <div className="examples-section">
                                <strong>Real-World Examples:</strong>
                                <ul>
                                  {concept.real_world_examples.map((example, i) => (
                                    <li key={i}>{example}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const getDifficultyColor = (difficulty) => {
  const colors = {
    beginner: '#10b981',
    intermediate: '#f59e0b',
    hard: '#ef4444',
    expert: '#8b5cf6'
  };
  return colors[difficulty] || '#6366f1';
};

export default CourseDetail;
