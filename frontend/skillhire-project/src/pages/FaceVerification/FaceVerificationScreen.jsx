import React, { useState, useEffect, useRef } from 'react';
import * as faceapi from 'face-api.js';
import './FaceVerification.css';

/**
 * FaceVerificationScreen Component
 * 
 * Real-time face recognition and identity verification before interview
 * - Captures candidate's face from webcam
 * - Generates face embedding
 * - Compares with registered face profile
 * - Ensures single authorized person
 * - Prevents impersonation with continuous monitoring
 */
const FaceVerificationScreen = ({ 
  user, 
  onVerificationSuccess, 
  onVerificationFailed,
  onEnrollmentRequired 
}) => {
  // State management
  const [verificationState, setVerificationState] = useState('idle'); // idle, enrolling, verifying, processing, success, failed
  const [faceDetected, setFaceDetected] = useState(false);
  const [faceCount, setFaceCount] = useState(0);
  const [faceConfidence, setFaceConfidence] = useState(0);
  const [matchPercentage, setMatchPercentage] = useState(0);
  const [verificationMessage, setVerificationMessage] = useState('');
  const [error, setError] = useState('');
  const [enrollmentMode, setEnrollmentMode] = useState(false);
  const [enrollmentPhotos, setEnrollmentPhotos] = useState([]);
  const [needsEnrollment, setNeedsEnrollment] = useState(false);

  // Refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const detectionIntervalRef = useRef(null);
  const streamRef = useRef(null);

  // FaceAPI initialization
  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = '/models'; // Place face-api models in public/models/
        await Promise.all([
          faceapi.nets.faceDetectionNet.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        console.log('Face-API models loaded successfully');
      } catch (err) {
        console.error('Failed to load face models:', err);
        setError('Failed to load face recognition models. Please refresh the page.');
      }
    };

    loadModels();

    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
    };
  }, []);

  // Start camera stream
  const startCamera = async () => {
    try {
      setVerificationState('enrolling');
      setVerificationMessage('Starting camera...');

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }

      // Wait for video to be ready
      await new Promise(resolve => {
        if (videoRef.current) {
          videoRef.current.onloadedmetadata = resolve;
        }
      });

      setVerificationMessage('Camera ready. Position your face in the frame...');
      startFaceDetection();
    } catch (err) {
      console.error('Camera error:', err);
      setError('Unable to access camera. Please check permissions and try again.');
      setVerificationState('failed');
    }
  };

  // Start continuous face detection
  const startFaceDetection = () => {
    detectionIntervalRef.current = setInterval(async () => {
      if (!videoRef.current || !canvasRef.current) return;

      try {
        const detections = await faceapi
          .detectAllFaces(videoRef.current)
          .withFaceLandmarks()
          .withFaceDescriptors()
          .withFaceExpressions();

        // Draw on canvas
        const displaySize = {
          width: videoRef.current.width,
          height: videoRef.current.height
        };

        faceapi.matchDimensions(canvasRef.current, displaySize);
        const resizedDetections = faceapi.resizeResults(detections, displaySize);

        // Clear canvas
        const ctx = canvasRef.current.getContext('2d');
        ctx.clearRect(0, 0, displaySize.width, displaySize.height);

        // Draw detections
        resizedDetections.forEach(detection => {
          const box = detection.detection.box;
          ctx.strokeStyle = '#00FF00';
          ctx.lineWidth = 2;
          ctx.strokeRect(box.x, box.y, box.width, box.height);

          // Draw confidence
          ctx.fillStyle = '#00FF00';
          ctx.font = '14px Arial';
          ctx.fillText(
            `Confidence: ${(detection.detection.score * 100).toFixed(0)}%`,
            box.x,
            box.y - 10
          );
        });

        // Update state
        setFaceCount(detections.length);
        if (detections.length > 0) {
          setFaceDetected(true);
          setFaceConfidence(Math.round(detections[0].detection.score * 100));

          // Single face = good
          if (detections.length === 1) {
            if (enrollmentMode) {
              setVerificationMessage('✅ Face detected. Click "Capture Photo" to continue.');
            } else {
              setVerificationMessage('✅ Face detected. Verifying identity...');
              // Auto-verify after 2 seconds of good detection
              verifyIdentity(detections[0].descriptor);
            }
          } else {
            setVerificationMessage(`⚠️ ${detections.length} faces detected. Only you should be in frame.`);
          }
        } else {
          setFaceDetected(false);
          setVerificationMessage('No face detected. Please position yourself in frame.');
        }
      } catch (err) {
        console.error('Detection error:', err);
      }
    }, 100); // Run detection every 100ms
  };

  // Capture photo for enrollment
  const captureEnrollmentPhoto = () => {
    if (faceCount !== 1) {
      setError('Exactly one face must be visible. Please position yourself clearly.');
      return;
    }

    if (videoRef.current && canvasRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0);

      const imageData = canvas.toDataURL('image/jpeg', 0.8);
      setEnrollmentPhotos([...enrollmentPhotos, imageData]);

      if (enrollmentPhotos.length + 1 >= 3) {
        setVerificationMessage(`✅ Captured ${enrollmentPhotos.length + 1}/3 photos. Ready to enroll!`);
      } else {
        setVerificationMessage(`Captured ${enrollmentPhotos.length + 1}/3 photos. ${3 - enrollmentPhotos.length - 1} more needed.`);
      }
    }
  };

  // Submit enrollment
  const submitEnrollment = async () => {
    if (enrollmentPhotos.length < 3) {
      setError('Please capture at least 3 photos from different angles.');
      return;
    }

    setVerificationState('processing');
    setVerificationMessage('Processing enrollment...');

    try {
      // Extract embeddings from enrolled photos
      const embeddings = [];

      for (const photoData of enrollmentPhotos) {
        const img = new Image();
        img.src = photoData;

        await new Promise(resolve => {
          img.onload = async () => {
            const detections = await faceapi
              .detectSingleFace(img)
              .withFaceLandmarks()
              .withFaceDescriptor();

            if (detections) {
              embeddings.push(Array.from(detections.descriptor));
            }
            resolve();
          };
        });
      }

      if (embeddings.length < 3) {
        setError('Could not detect face in all photos. Please try again.');
        setVerificationState('failed');
        return;
      }

      // Send enrollment to backend
      const response = await fetch('/auth/api/face/enroll/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: JSON.stringify({
          embeddings: embeddings,
          enrollment_type: 'multi_angle',
          reference_image: enrollmentPhotos[0] // Save first photo as reference
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Enrollment failed');
      }

      setVerificationState('success');
      setVerificationMessage('✅ Face enrollment successful! You can now proceed to interviews.');
      
      setTimeout(() => {
        onVerificationSuccess({
          verified: true,
          enrollmentStatus: 'completed',
          confidence: 100
        });
      }, 2000);
    } catch (err) {
      console.error('Enrollment error:', err);
      setError(`Enrollment failed: ${err.message}`);
      setVerificationState('failed');
    }
  };

  // Verify identity against registered face
  const verifyIdentity = async (currentDescriptor) => {
    if (verificationState !== 'idle' && verificationState !== 'enrolling') return;

    setVerificationState('verifying');

    try {
      // Get registered face embedding from backend
      const response = await fetch('/auth/api/face/verify/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: JSON.stringify({
          current_descriptor: Array.from(currentDescriptor)
        })
      });

      const data = await response.json();

      if (data.verified) {
        setMatchPercentage(Math.round(data.confidence * 100));
        setVerificationMessage(`✅ Identity verified! Match: ${Math.round(data.confidence * 100)}%`);
        setVerificationState('success');

        setTimeout(() => {
          stopCamera();
          onVerificationSuccess({
            verified: true,
            confidence: data.confidence,
            verfiedAt: new Date().toISOString()
          });
        }, 2000);
      } else {
        if (data.error === 'no_enrollment') {
          setNeedsEnrollment(true);
          setVerificationMessage('⚠️ Face not registered. Please enroll first.');
        } else {
          setVerificationMessage(`❌ Face mismatch. Match: ${Math.round(data.confidence * 100)}%`);
          setError('Verification failed. This does not appear to be your enrolled face.');
        }
        setVerificationState('failed');
      }
    } catch (err) {
      console.error('Verification error:', err);
      setNeedsEnrollment(true);
      setError('Verification service error. Please check your enrollment status.');
      setVerificationState('failed');
    }
  };

  // Stop camera stream
  const stopCamera = () => {
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="face-verification-container">
      <div className="verification-header">
        <h1>🔐 Identity Verification</h1>
        <p>Verify your identity before starting the interview</p>
      </div>

      <div className="verification-content">
        {!enrollmentMode && !needsEnrollment && (
          <div className="verification-setup">
            <h2>Verify Your Face</h2>
            <p>You must be the enrolled candidate to proceed with the interview.</p>
            <p className="verification-info">
              Your face will be continuously monitored during the interview to prevent impersonation.
            </p>
            
            {verificationState === 'idle' && (
              <button 
                onClick={startCamera}
                className="btn-primary btn-lg"
              >
                🎥 Start Face Verification
              </button>
            )}
          </div>
        )}

        {!enrollmentMode && !needsEnrollment && (verificationState !== 'idle') && (
          <div className="verification-camera">
            <div className="camera-container">
              <video
                ref={videoRef}
                autoPlay
                muted
                className="verification-video"
              />
              <canvas
                ref={canvasRef}
                className="verification-canvas"
              />
            </div>

            <div className="verification-status">
              <div className={`status-indicator ${faceDetected ? 'active' : 'inactive'}`}>
                {faceDetected ? '✅ Face Detected' : '⏳ Detecting face...'}
              </div>

              <div className="face-metrics">
                <div className="metric">
                  <span className="metric-label">Faces in frame:</span>
                  <span className={`metric-value ${faceCount === 1 ? 'good' : 'warning'}`}>
                    {faceCount}
                  </span>
                </div>
                <div className="metric">
                  <span className="metric-label">Confidence:</span>
                  <span className="metric-value">{faceConfidence}%</span>
                </div>
                {verificationState === 'verifying' && (
                  <div className="metric">
                    <span className="metric-label">Match:</span>
                    <span className="metric-value">{matchPercentage}%</span>
                  </div>
                )}
              </div>

              <div className="verification-message">
                {verificationMessage}
              </div>

              {verificationState === 'processing' && (
                <div className="loading-spinner">
                  <div className="spinner"></div>
                  <p>Processing verification...</p>
                </div>
              )}

              {verificationState === 'success' && (
                <div className="success-message">✅ Verification successful!</div>
              )}

              {verificationState === 'failed' && (
                <div className="failed-message">❌ Verification failed</div>
              )}
            </div>
          </div>
        )}

        {(enrollmentMode || needsEnrollment) && (
          <div className="enrollment-mode">
            <h2>📸 Face Enrollment</h2>
            <p>Capture 3 clear photos of your face from different angles for identification security.</p>

            {verificationState === 'idle' && enrollmentPhotos.length === 0 && (
              <button 
                onClick={startCamera}
                className="btn-primary btn-lg"
              >
                🎥 Start Camera
              </button>
            )}

            {(verificationState !== 'idle' || enrollmentPhotos.length > 0) && (
              <div className="enrollment-camera">
                {enrollmentPhotos.length === 0 && (
                  <div className="camera-container">
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      className="verification-video"
                    />
                    <canvas
                      ref={canvasRef}
                      className="verification-canvas"
                    />
                  </div>
                )}

                <div className="enrollment-status">
                  <h3>Captured: {enrollmentPhotos.length}/3</h3>
                  <div className="enrollment-progress">
                    {[1, 2, 3].map(i => (
                      <div 
                        key={i} 
                        className={`progress-unit ${i <= enrollmentPhotos.length ? 'completed' : 'pending'}`}
                      >
                        {i}
                      </div>
                    ))}
                  </div>

                  {enrollmentPhotos.length > 0 && (
                    <div className="enrollment-preview">
                      <h4>Captured Photos:</h4>
                      <div className="preview-grid">
                        {enrollmentPhotos.map((photo, idx) => (
                          <img key={idx} src={photo} alt={`Photo ${idx + 1}`} />
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="enrollment-actions">
                    {enrollmentPhotos.length < 3 && verificationState !== 'processing' && (
                      <button 
                        onClick={captureEnrollmentPhoto}
                        className="btn-primary"
                        disabled={faceCount !== 1}
                      >
                        📷 Capture Photo {enrollmentPhotos.length + 1}
                      </button>
                    )}

                    {enrollmentPhotos.length >= 3 && verificationState !== 'processing' && (
                      <button 
                        onClick={submitEnrollment}
                        className="btn-success btn-lg"
                      >
                        ✅ Complete Enrollment
                      </button>
                    )}

                    <button 
                      onClick={() => {
                        stopCamera();
                        setEnrollmentMode(false);
                        setEnrollmentPhotos([]);
                        setVerificationState('idle');
                      }}
                      className="btn-secondary"
                    >
                      ❌ Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {verificationState === 'processing' && (
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>Processing enrollment...</p>
              </div>
            )}

            {verificationState === 'success' && (
              <div className="success-message">
                ✅ Enrollment successful! Redirecting to verification...
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="error-banner">
            <p>{error}</p>
            <button 
              onClick={() => setError('')}
              className="btn-sm"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      <div className="verification-footer">
        <p>🔒 Your face data is encrypted and used only for interview authentication. <a href="#privacy">Privacy Policy</a></p>
      </div>
    </div>
  );
};

export default FaceVerificationScreen;
