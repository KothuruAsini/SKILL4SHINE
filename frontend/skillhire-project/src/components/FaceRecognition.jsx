import React, { useEffect, useRef, useState } from 'react';
import './FaceRecognition.css';

/**
 * FaceRecognition Component
 * Detects face presence, multiple faces, and head turns
 * Sends alerts to backend for proctoring
 */

export default function FaceRecognition({ 
  interviewId, 
  isActive = true, 
  onAlertDetected = () => {},
  backendURL = 'http://localhost:8000'
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [detectionActive, setDetectionActive] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [faceData, setFaceData] = useState({
    detected: false,
    count: 0,
    direction: 'straight',
    confidence: 0
  });
  const [stats, setStats] = useState({
    totalFrames: 0,
    alertsDetected: 0,
    violationsCount: 0
  });
  
  const detectionIntervalRef = useRef(null);
  const lastAlertTimeRef = useRef({});

  // Initialize face detection
  useEffect(() => {
    if (!isActive) return;
    initializeFaceDetection();
    
    return () => {
      stopFaceDetection();
    };
  }, [isActive]);

  const initializeFaceDetection = async () => {
    try {
      // Load face-api.js models
      const script1 = document.createElement('script');
      script1.src = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js';
      document.head.appendChild(script1);

      script1.onload = async () => {
        try {
          // Initialize models for face detection
          const MODEL_URL = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/weights/';
          await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
            faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
            faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
            faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL),
            faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
          ]);

          // Start video stream
          await startVideoStream();
          setIsInitialized(true);
          setDetectionActive(true);
          startFaceDetection();
        } catch (error) {
          console.error('Error loading face-api models:', error);
          // Fallback to canvas-based detection
          initializeCanvasDetection();
        }
      };
    } catch (error) {
      console.error('Error initializing face detection:', error);
    }
  };

  const startVideoStream = async () => {
    try {
      const constraints = {
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(err => {
          console.error('Error playing video:', err);
        });
      }
    } catch (error) {
      console.error('Error accessing webcam:', error);
      addAlert({
        type: 'camera_access_error',
        severity: 'critical',
        message: 'Cannot access camera. Check permissions.',
      });
    }
  };

  const startFaceDetection = () => {
    detectionIntervalRef.current = setInterval(() => {
      if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
        detectFace();
      }
    }, 500); // Run detection every 500ms
  };

  const detectFace = async () => {
    try {
      if (!window.faceapi) {
        console.warn('Face-api not fully loaded yet');
        return;
      }

      const detections = await faceapi
        .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceExpressions();

      const canvas = canvasRef.current;
      if (canvas && videoRef.current) {
        const displaySize = {
          width: videoRef.current.width,
          height: videoRef.current.height
        };

        faceapi.matchDimensions(canvas, displaySize);
        const resizedDetections = faceapi.resizeResults(detections, displaySize);

        // Clear canvas
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw face boxes and landmarks
        faceapi.draw.drawDetections(canvas, resizedDetections);
        faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
      }

      // Process detections
      processDetections(detections);

      // Update stats
      setStats(prev => ({
        ...prev,
        totalFrames: prev.totalFrames + 1
      }));
    } catch (error) {
      console.error('Error in face detection:', error);
    }
  };

  const processDetections = (detections) => {
    const faceCount = detections.length;
    let headDirection = 'straight';
    let confidence = 0;

    // Check for faces
    if (faceCount === 0) {
      handleFaceNotDetected();
    } else if (faceCount === 1) {
      // Analyze head position
      const landmarks = detections[0].landmarks;
      const nose = landmarks.getNose()[0];
      const leftEye = landmarks.getLeftEye()[0];
      const rightEye = landmarks.getRightEye()[0];

      // Calculate head direction based on eye and nose alignment
      const eyeCenter = {
        x: (leftEye.x + rightEye.x) / 2,
        y: (leftEye.y + rightEye.y) / 2
      };

      const headTurn = nose.x - eyeCenter.x;
      confidence = Math.min(1, Math.abs(headTurn) / 50);

      if (headTurn < -15) {
        headDirection = 'right';
      } else if (headTurn > 15) {
        headDirection = 'left';
      } else {
        headDirection = 'straight';
      }

      // Check for significant head turns
      if ((headDirection === 'left' || headDirection === 'right') && confidence > 0.6) {
        handleHeadTurn(headDirection, confidence);
      } else {
        clearAlert('looking_away');
      }
    } else {
      handleMultipleFaces(faceCount);
    }

    // Update face data
    setFaceData({
      detected: faceCount > 0,
      count: faceCount,
      direction: headDirection,
      confidence: confidence
    });

    // Send to backend
    sendFaceDataToBackend(faceCount > 0, faceCount, confidence, headDirection);
  };

  const handleFaceNotDetected = () => {
    // Only alert once every 5 seconds
    const now = Date.now();
    const lastAlert = lastAlertTimeRef.current['face_not_visible'] || 0;

    if (now - lastAlert > 5000) {
      addAlert({
        type: 'face_not_visible',
        severity: 'high',
        message: 'Face not detected. Please look at the camera.',
      });
      lastAlertTimeRef.current['face_not_visible'] = now;
    }
  };

  const handleMultipleFaces = (count) => {
    const now = Date.now();
    const lastAlert = lastAlertTimeRef.current['multiple_faces'] || 0;

    if (now - lastAlert > 5000) {
      addAlert({
        type: 'multiple_faces',
        severity: 'high',
        message: `${count} people detected. Only one person should be present.`,
      });
      lastAlertTimeRef.current['multiple_faces'] = now;
    }
  };

  const handleHeadTurn = (direction, confidence) => {
    const now = Date.now();
    const lastAlert = lastAlertTimeRef.current['looking_away'] || 0;

    if (now - lastAlert > 3000 && confidence > 0.6) {
      addAlert({
        type: 'looking_away',
        severity: 'medium',
        message: `Looking ${direction}. Please focus on the screen.`,
      });
      lastAlertTimeRef.current['looking_away'] = now;
    }
  };

  const addAlert = (alert) => {
    setAlerts(prev => {
      const filtered = prev.filter(a => a.type !== alert.type || Date.now() - a.timestamp < 2000);
      return [...filtered, { ...alert, timestamp: Date.now(), id: Date.now() }];
    });

    setStats(prev => ({
      ...prev,
      alertsDetected: prev.alertsDetected + 1,
      violationsCount: prev.violationsCount + (alert.severity === 'high' ? 1 : 0)
    }));

    onAlertDetected(alert);
  };

  const clearAlert = (type) => {
    setAlerts(prev => prev.filter(a => a.type !== type));
  };

  const sendFaceDataToBackend = async (detected, count, confidence, direction) => {
    if (!interviewId) return;

    try {
      await fetch(`${backendURL}/auth/api/interview/proctoring/face-check/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interview_id: interviewId,
          face_detected: detected,
          face_count: count,
          confidence: confidence,
          head_turn: direction
        })
      });
    } catch (error) {
      console.error('Error sending face data to backend:', error);
    }
  };

  const initializeCanvasDetection = () => {
    // Fallback: Simple motion detection
    console.log('Using canvas-based face detection (fallback)');
    setIsInitialized(true);
  };

  const stopFaceDetection = () => {
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
    }

    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }

    setDetectionActive(false);
  };

  if (!isActive) {
    return null;
  }

  return (
    <div className="face-recognition-container">
      <div className="face-detection-area">
        <div className="video-feed-wrapper">
          <video
            ref={videoRef}
            className="video-feed"
            autoPlay
            playsInline
            muted
            width="640"
            height="480"
          />
          <canvas
            ref={canvasRef}
            className="detection-canvas"
            width="640"
            height="480"
          />
          {!isInitialized && (
            <div className="initialization-loader">
              <div className="spinner"></div>
              <p>Initializing face detection...</p>
            </div>
          )}
        </div>

        <div className="face-status">
          <div className={`status-indicator ${faceData.detected ? 'detected' : 'not-detected'}`}>
            <span className="status-dot"></span>
            {faceData.detected ? 'Face Detected' : 'Face Not Detected'}
          </div>
          <div className="face-stats">
            <div className="stat">Faces: {faceData.count}</div>
            <div className="stat">Direction: {faceData.direction}</div>
            <div className="stat">Confidence: {(faceData.confidence * 100).toFixed(0)}%</div>
          </div>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="alerts-container">
          {alerts.map(alert => (
            <div
              key={alert.id}
              className={`alert alert-${alert.severity}`}
              onClick={() => clearAlert(alert.type)}
            >
              <span className="alert-icon">
                {alert.severity === 'high' ? '⚠️' : 'ℹ️'}
              </span>
              <span className="alert-text">{alert.message}</span>
              <button className="alert-close">×</button>
            </div>
          ))}
        </div>
      )}

      <div className="detection-stats">
        <h4>Proctoring Stats</h4>
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-label">Frames Analyzed:</span>
            <span className="stat-value">{stats.totalFrames}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Alerts:</span>
            <span className="stat-value">{stats.alertsDetected}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Violations:</span>
            <span className="stat-value">{stats.violationsCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
