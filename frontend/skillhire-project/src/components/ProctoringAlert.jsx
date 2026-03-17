import React, { useState, useEffect } from 'react';
import './ProctoringAlertPremium.css';

const ProctoringAlert = ({ alerts, onAcknowledge, onTerminate }) => {
  const [visibleAlerts, setVisibleAlerts] = useState([]);

  useEffect(() => {
    setVisibleAlerts(alerts);
  }, [alerts]);

  const handleClose = (alertId) => {
    setVisibleAlerts(prev => prev.filter(alert => alert.id !== alertId));
    onAcknowledge(alertId);
  };

  const handleTerminate = (alertId) => {
    setVisibleAlerts(prev => prev.filter(alert => alert.id !== alertId));
    onTerminate(alertId);
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical':
        return '🚨';
      case 'high':
        return '⚠️';
      case 'medium':
        return '🔔';
      case 'low':
        return 'ℹ️';
      default:
        return '🔔';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return '#dc2626';
      case 'high':
        return '#ea580c';
      case 'medium':
        return '#d97706';
      case 'low':
        return '#65a30d';
      default:
        return '#6b7280';
    }
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const alertTime = new Date(timestamp);
    const diffMs = now - alertTime;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins === 1) return '1 minute ago';
    if (diffMins < 60) return `${diffMins} minutes ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours === 1) return '1 hour ago';
    return `${diffHours} hours ago`;
  };

  if (visibleAlerts.length === 0) return null;

  return (
    <div className="proctoring-alerts-container">
      {visibleAlerts.map(alert => (
        <div
          key={alert.id}
          className={`proctoring-alert ${alert.severity}`}
        >
          <div className="alert-header">
            <div className="alert-icon">
              {getSeverityIcon(alert.severity)}
            </div>
            <div className="alert-content">
              <h4>{alert.title}</h4>
              <p className="alert-message">{alert.message}</p>
              <div className="alert-meta">
                <span className="alert-time">{formatTime(alert.timestamp)}</span>
                <span className={`alert-severity ${alert.severity}`}>
                  {alert.severity}
                </span>
              </div>
            </div>
            <button
              className="alert-close"
              onClick={() => handleClose(alert.id)}
              aria-label="Close alert"
            >
              ×
            </button>
          </div>

          {alert.severity === 'critical' && (
            <div className="alert-actions">
              <button
                className="alert-terminate"
                onClick={() => handleTerminate(alert.id)}
              >
                Terminate Interview
              </button>
              <button
                className="alert-acknowledge"
                onClick={() => handleClose(alert.id)}
              >
                Acknowledge
              </button>
            </div>
          )}

          {alert.autoClose && (
            <div className="alert-progress">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    animationDuration: `${alert.autoCloseDelay || 10}s`
                  }}
                ></div>
              </div>
              <span className="progress-text">
                Auto-closing in {alert.autoCloseDelay || 10}s
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ProctoringAlert;
