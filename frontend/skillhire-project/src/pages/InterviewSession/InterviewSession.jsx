import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./InterviewSession.css";

const InterviewSession = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const detectionIntervalRef = useRef(null);

  // Extract state from navigation or query params
  const searchParams = new URLSearchParams(location.search);
  const state = location.state || {};
  const interviewId = state.interviewId || Number(searchParams.get("interviewId")) || null;
  const interviewType = state.interviewType || searchParams.get("interviewType") || "";
  const difficulty = state.difficulty || searchParams.get("difficulty") || "";
  const jobRole = state.jobRole || searchParams.get("jobRole") || "";
  const duration = state.duration || Number(searchParams.get("duration")) || 30;
  const username = state.username || searchParams.get("username") || "";
  const subscriptionMode = state.subscriptionMode || searchParams.get("subscriptionMode") || "free";

  // Interview state
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [codeAnswers, setCodeAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(duration * 60);
  const [isRecording, setIsRecording] = useState(true); // Auto-start
  const [videoStream, setVideoStream] = useState(null);
  const [isListening, setIsListening] = useState(true); // Auto-start
  const [liveTranscript, setLiveTranscript] = useState("");
  const [currentAnswer, setCurrentAnswer] = useState("");

  // Participant image loading state
  const [participantImageLoading, setParticipantImageLoading] = useState(true);
  const participantImageRef = useRef(null);

  // Use useEffect to handle image loading more reliably
  useEffect(() => {
    const img = participantImageRef.current;
    if (!img) {
      // If no image element exists, set loading to false
      setParticipantImageLoading(false);
      return;
    }

    // Function to handle successful load
    const handleLoad = () => {
      setParticipantImageLoading(false);
    };

    // Function to handle error
    const handleError = () => {
      setParticipantImageLoading(false);
    };

    // Check if image is already loaded (cached or fast loading)
    if (img.complete) {
      if (img.naturalHeight !== 0) {
        // Image loaded successfully
        setParticipantImageLoading(false);
      } else {
        // Image failed to load (naturalHeight is 0 on error)
        setParticipantImageLoading(false);
      }
      return;
    }

    // Image is still loading, set up event listeners
    img.addEventListener('load', handleLoad);
    img.addEventListener('error', handleError);

    // Cleanup function
    return () => {
      img.removeEventListener('load', handleLoad);
      img.removeEventListener('error', handleError);
    };
  }, []);

  // Also check on component mount if image is already loaded
  useEffect(() => {
    const img = participantImageRef.current;
    if (img && img.complete && img.naturalHeight !== 0) {
      setParticipantImageLoading(false);
    }
  }, []);
  
  // Proctoring state
  const [alerts, setAlerts] = useState([]);
  const [violationsCount, setViolationsCount] = useState(0);
  const [faceDetectionStatus, setFaceDetectionStatus] = useState("Detecting...");
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [screenStream, setScreenStream] = useState(null);
  const [criticalViolations, setCriticalViolations] = useState(0);
  const [hasWarned, setHasWarned] = useState(false);
  const [showAutoSubmitWarning, setShowAutoSubmitWarning] = useState(false);
  const [isVideoMaximized, setIsVideoMaximized] = useState(false);
  
  // AI Interview state
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Behavior and movement tracking state
  const [behaviorMetrics, setBehaviorMetrics] = useState({
    headMovements: 0,
    eyeContact: "good",
    fidgeting: 0,
    distractions: 0,
    lastHeadPosition: null,
    faceBoundingBox: null
  });

  // Initialize everything on mount
  useEffect(() => {
    if (!interviewId) {
      navigate("/student/mock-interview");
      return;
    }

    initializeInterview();
    return () => cleanup();
  }, [interviewId]);

  // Timer
  useEffect(() => {
    if (timeLeft <= 0) {
      handleAutoSubmit();
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  // Auto-start when questions load
  useEffect(() => {
    if (questions.length > 0 && currentQuestion === 0) {
      speakQuestion(questions[0]);
    }
  }, [questions]);

  const initializeInterview = async () => {
    await Promise.all([
      startCamera(),
      startVoiceRecognition(),
      fetchQuestions(),
      startFaceDetection()
    ]);
  };

  const cleanup = () => {
    // Stop video stream
    if (videoStream) {
      videoStream.getTracks().forEach(track => track.stop());
    }
    
    // Stop screen sharing
    if (screenStream) {
      screenStream.getTracks().forEach(track => track.stop());
    }
    
    // Stop voice recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.log("Recognition already stopped");
      }
    }
    
    // Stop face detection
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
    }
    
    // Stop media recorder
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (err) {
        console.log("Recorder already stopped");
      }
    }
    
    // Stop all speech synthesis (AI speaking)
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    
    // Reset states
    setIsRecording(false);
    setIsListening(false);
    setIsAISpeaking(false);
    setIsScreenSharing(false);
    
    console.log("✅ All interview resources cleaned up");
  };

  // Fetch questions from backend
  const fetchQuestions = async () => {
    try {
      const response = await fetch(
        `http://localhost:8000/auth/api/interview/${interviewId}/questions/`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("accessToken")}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.questions) {
          setQuestions(data.questions);
          return;
        }
      }
    } catch (err) {
      console.error("Error loading questions:", err);
    }

    // Fallback to mock questions
    setQuestions(generateMockQuestions());
  };

  const generateMockQuestions = () => {
    const questionBank = {
      technical: [
        { id: 1, text: "Explain the concept of closures in JavaScript with practical examples.", kind: "text" },
        { id: 2, text: "What is the difference between REST and GraphQL APIs?", kind: "text" },
        { id: 3, text: "How would you optimize a slow database query?", kind: "text" },
        { id: 4, text: "Implement a function to check if a string is a palindrome.", kind: "coding", starterCode: "function isPalindrome(str) {\n  // Your code here\n}" },
        { id: 5, text: "Explain the SOLID principles in object-oriented programming.", kind: "text" },
        { id: 6, text: "How do you handle state management in React applications?", kind: "text" }
      ],
      behavioral: [
        { id: 1, text: "Tell me about a time when you had to work under pressure. How did you handle it?", kind: "text" },
        { id: 2, text: "Describe a situation where you had to resolve a conflict with a team member.", kind: "text" },
        { id: 3, text: "What is your biggest professional achievement and why?", kind: "text" },
        { id: 4, text: "How do you prioritize tasks when you have multiple deadlines?", kind: "text" },
        { id: 5, text: "Tell me about a time you failed and what you learned from it.", kind: "text" },
        { id: 6, text: "How do you stay updated with the latest industry trends?", kind: "text" }
      ],
      system_design: [
        { id: 1, text: "Design a URL shortening service like bit.ly. Explain the architecture.", kind: "text" },
        { id: 2, text: "How would you design a real-time chat application for millions of users?", kind: "text" },
        { id: 3, text: "Design a distributed caching system. What considerations would you make?", kind: "text" },
        { id: 4, text: "How would you design Instagram's feed system?", kind: "text" },
        { id: 5, text: "Design a rate limiter for an API. Explain your approach.", kind: "text" },
        { id: 6, text: "How would you architect a ride-sharing service like Uber?", kind: "text" }
      ]
    };

    return questionBank[interviewType] || questionBank.technical;
  };

  // Camera auto-start
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true
      });
      setVideoStream(stream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      // Start recording automatically
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      const chunks = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        await uploadMedia(blob, "video");
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Camera error:", err);
      addAlert("CAMERA_ERROR", "Failed to access camera. Please allow camera permissions.", "high");
    }
  };

  // Voice recognition auto-start
  const startVoiceRecognition = () => {
    if (!('webkitSpeechRecognition' in window)) {
      console.error("Speech recognition not supported");
      return;
    }

    const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setIsListening(true);
      console.log("Voice recognition started");
    };

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript + " ";
        } else {
          interim += transcript;
        }
      }

      if (final) {
        setCurrentAnswer(prev => prev + final);
        const question = questions[currentQuestion];
        if (question) {
          setAnswers(prev => ({
            ...prev,
            [question.id]: (prev[question.id] || "") + final
          }));
        }
      }

      setLiveTranscript(interim);
    };

    recognition.onerror = (e) => {
      console.error("Voice recognition error:", e);
      if (e.error === 'no-speech') {
        addAlert("NO_SPEECH", "No speech detected. Please speak your answer.", "medium");
      }
    };

    recognition.onend = () => {
      // Auto-restart if still in interview
      if (currentQuestion < questions.length && !isSubmitting) {
        setTimeout(() => recognition.start(), 100);
      }
    };

    recognition.start();
  };

  // Face detection with alerts
  const startFaceDetection = () => {
    detectionIntervalRef.current = setInterval(() => {
      detectFace();
      detectElectronicDevices();
    }, 1000);
  };

  const detectFace = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const brightness = calculateBrightness(imageData);

    // Simple face detection based on brightness and positioning
    if (brightness < 50) {
      addAlert("FACE_NOT_VISIBLE", "Face not clearly visible. Please ensure proper lighting.", "medium");
      setFaceDetectionStatus("⚠️ Poor Lighting");
      return false; // Face not properly detected
    } else if (brightness > 200) {
      addAlert("FACE_NOT_VISIBLE", "Too much light. Adjust your position.", "medium");
      setFaceDetectionStatus("⚠️ Overexposed");
      return false; // Face not properly detected
    } else {
      // Check if face is centered (45-degree turn detection)
      const centerBrightness = getCenterBrightness(imageData);
      const leftBrightness = getLeftBrightness(imageData);
      const rightBrightness = getRightBrightness(imageData);

      if (leftBrightness > centerBrightness * 2.5) {
        addAlert("FACE_TURNED_LEFT", "👈 Face turned left 45° detected! Please face the camera.", "high");
        setFaceDetectionStatus("⚠️ Face Turned Left");
        speakAlert("Please keep your face towards the camera");
        
        // Critical violation - increment counter
        setCriticalViolations(prev => prev + 1);
        
        // Stop interview after 3 critical violations
        if (criticalViolations >= 2) {
          speakAlert("Interview stopped due to multiple proctoring violations");
          setTimeout(() => handleAutoSubmit(), 3000);
        }
        return false;
      } else if (rightBrightness > centerBrightness * 2.5) {
        addAlert("FACE_TURNED_RIGHT", "👉 Face turned right 45° detected! Please face the camera.", "high");
        setFaceDetectionStatus("⚠️ Face Turned Right");
        speakAlert("Please keep your face towards the camera");
        
        // Critical violation - increment counter
        setCriticalViolations(prev => prev + 1);
        
        // Stop interview after 3 critical violations
        if (criticalViolations >= 2) {
          speakAlert("Interview stopped due to multiple proctoring violations");
          setTimeout(() => handleAutoSubmit(), 3000);
        }
        return false;
      } else if (centerBrightness < 80) {
        addAlert("FACE_NOT_DETECTED", "❌ Face not detected! Stay in frame.", "high");
        setFaceDetectionStatus("❌ No Face");
        speakAlert("Face not detected. Please stay in frame");
        
        // Critical violation - increment counter
        setCriticalViolations(prev => prev + 1);
        
        // Stop interview after 3 critical violations
        if (criticalViolations >= 2) {
          speakAlert("Interview stopped due to multiple proctoring violations");
          setTimeout(() => handleAutoSubmit(), 3000);
        }
        return false;
      } else {
        setFaceDetectionStatus("✅ Face Detected");
        return true; // Face properly detected
      }
    }
  };

  const calculateBrightness = (imageData) => {
    let totalBrightness = 0;
    const data = imageData.data;
    const pixels = data.length / 4;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      totalBrightness += (r + g + b) / 3;
    }

    return totalBrightness / pixels;
  };

  const getCenterBrightness = (imageData) => {
    const { width, height, data } = imageData;
    let brightness = 0;
    let count = 0;

    for (let y = Math.floor(height * 0.3); y < Math.floor(height * 0.7); y++) {
      for (let x = Math.floor(width * 0.3); x < Math.floor(width * 0.7); x++) {
        const index = (y * width + x) * 4;
        brightness += (data[index] + data[index + 1] + data[index + 2]) / 3;
        count++;
      }
    }

    return count > 0 ? brightness / count : 0;
  };

  const getLeftBrightness = (imageData) => {
    const { width, height, data } = imageData;
    let brightness = 0;
    let count = 0;

    for (let y = Math.floor(height * 0.3); y < Math.floor(height * 0.7); y++) {
      for (let x = 0; x < Math.floor(width * 0.3); x++) {
        const index = (y * width + x) * 4;
        brightness += (data[index] + data[index + 1] + data[index + 2]) / 3;
        count++;
      }
    }

    return count > 0 ? brightness / count : 0;
  };

  const getRightBrightness = (imageData) => {
    const { width, height, data } = imageData;
    let brightness = 0;
    let count = 0;

    for (let y = Math.floor(height * 0.3); y < Math.floor(height * 0.7); y++) {
      for (let x = Math.floor(width * 0.7); x < width; x++) {
        const index = (y * width + x) * 4;
        brightness += (data[index] + data[index + 1] + data[index + 2]) / 3;
        count++;
      }
    }

    return count > 0 ? brightness / count : 0;
  };

  // Electronic device detection (simplified)
  const detectElectronicDevices = () => {
    // Check if user switched tabs/windows
    if (document.hidden) {
      addAlert("TAB_SWITCH", "📱 Tab switch detected! Stay on interview page.", "high");
      speakAlert("Please stay on the interview page");
    }

    // Check for multiple monitors (simplified check)
    if (window.screen.width > 2560 || window.outerWidth !== window.innerWidth) {
      addAlert("MULTIPLE_DISPLAYS", "🖥️ Multiple displays detected!", "medium");
    }
  };

  // Add alert with auto-submit logic
  const addAlert = (type, message, severity) => {
    const alert = {
      id: Date.now(),
      type,
      message,
      severity,
      timestamp: new Date().toISOString()
    };

    setAlerts(prev => {
      // Avoid duplicate alerts within 5 seconds
      const recent = prev.find(a => 
        a.type === type && 
        Date.now() - new Date(a.timestamp).getTime() < 5000
      );
      
      if (recent) return prev;

      setViolationsCount(c => c + 1);
      saveAlertToBackend(alert);
      
      // Track critical violations (face not detected, tab switch)
      const criticalTypes = ['FACE_NOT_DETECTED', 'TAB_SWITCH', 'FACE_TURNED_LEFT', 'FACE_TURNED_RIGHT'];
      if (criticalTypes.includes(type)) {
        setCriticalViolations(count => {
          const newCount = count + 1;
          
          // First critical violation: Show warning
          if (newCount === 1 && !hasWarned) {
            setHasWarned(true);
            setShowAutoSubmitWarning(true);
            speakAlert("Warning: Critical violation detected. Please correct your position or the interview will be auto-submitted.");
            
            // Auto-submit after 10 seconds if not corrected
            setTimeout(() => {
              setShowAutoSubmitWarning(false);
            }, 10000);
          }
          // Second critical violation: Auto-submit
          else if (newCount >= 2) {
            setTimeout(() => {
              speakAlert("Multiple critical violations detected. Interview will be submitted now.");
              handleAutoSubmit();
            }, 2000);
          }
          
          return newCount;
        });
      }
      
      return [alert, ...prev].slice(0, 10); // Keep last 10
    });
  };

  const saveAlertToBackend = async (alert) => {
    try {
      await fetch(`http://localhost:8000/auth/api/interview/${interviewId}/alert/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("accessToken")}`
        },
        body: JSON.stringify({
          type: alert.type,
          description: alert.message,
          severity: alert.severity
        })
      });
    } catch (err) {
      console.error("Error saving alert:", err);
    }
  };

  // AI speaks the question
  const speakQuestion = (question) => {
    if (!question) return;

    setIsAISpeaking(true);
    setAiMessage(`Question ${currentQuestion + 1}: ${question.text}`);

    const utterance = new SpeechSynthesisUtterance(question.text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.onend = () => {
      setIsAISpeaking(false);
      setAiMessage("Listening to your answer...");
    };

    window.speechSynthesis.speak(utterance);
  };

  // Speak alert
  const speakAlert = (message) => {
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 1.1;
    utterance.pitch = 1.2;
    window.speechSynthesis.speak(utterance);
  };

  // Upload media
  const uploadMedia = async (blob, mediaType) => {
    try {
      const formData = new FormData();
      formData.append("media", blob);
      formData.append("type", mediaType);

      await fetch(`http://localhost:8000/auth/api/interview/${interviewId}/media/`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("accessToken")}`
        },
        body: formData
      });
    } catch (err) {
      console.error("Media upload error:", err);
    }
  };

  // Navigation with face detection check
  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      // Check if face is detected before allowing next question
      const faceDetected = faceDetectionStatus.includes("✅");
      
      if (!faceDetected) {
        speakAlert("Please ensure your face is visible before proceeding to the next question");
        addAlert("NEXT_BLOCKED", "Next question blocked - Face not detected. Please position yourself properly.", "high");
        return; // Don't allow next question
      }
      
      // Mark current answer if empty (no answer = 0 marks)
      if (!answers[questions[currentQuestion].id] || !answers[questions[currentQuestion].id].trim()) {
        setAnswers(prev => ({
          ...prev,
          [questions[currentQuestion].id]: "" // Empty answer = 0 marks
        }));
      }
      
      setCurrentQuestion(prev => prev + 1);
      setCurrentAnswer("");
      setLiveTranscript("");
      speakQuestion(questions[currentQuestion + 1]);
    }
  };

  const skipQuestion = () => {
    addAlert("QUESTION_SKIPPED", "Question skipped without answer.", "low");
    handleNext();
  };

  // Screen share toggle
  const toggleScreenShare = async () => {
    if (isScreenSharing && screenStream) {
      screenStream.getTracks().forEach(track => track.stop());
      setScreenStream(null);
      setIsScreenSharing(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: "always" }
      });
      setScreenStream(stream);
      setIsScreenSharing(true);

      stream.getVideoTracks()[0].onended = () => {
        setScreenStream(null);
        setIsScreenSharing(false);
      };
    } catch (err) {
      console.error("Screen share error:", err);
    }
  };

  // Submit interview
  const handleSubmitClick = () => {
    setShowSubmitConfirm(true);
  };

  const confirmSubmit = async () => {
    setShowSubmitConfirm(false);
    setIsSubmitting(true);
    await submitInterview();
  };

  const handleAutoSubmit = async () => {
    setIsSubmitting(true);
    await submitInterview();
  };

  const submitInterview = async () => {
    if (isSubmitting) return; // Prevent double submission
    
    // Stop all recording, audio, speaker, and media BEFORE submitting
    console.log("🛑 Stopping all interview resources before submission...");
    cleanup();

    try {
      const response = await fetch(
        `http://localhost:8000/auth/api/interview/${interviewId}/submit/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("accessToken")}`
          },
          body: JSON.stringify({
            answers: answers,
            codeAnswers: codeAnswers,
            violationsCount: violationsCount,
            criticalViolations: criticalViolations,
            timeTaken: (duration * 60) - timeLeft,
            autoSubmitted: criticalViolations >= 2
          })
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Submit failed with status:", response.status, errorText);
        
        // Try to parse error details
        try {
          const errorData = JSON.parse(errorText);
          alert(`Failed to submit: ${errorData.error || errorData.message || 'Server error'}`);
        } catch {
          alert(`Failed to submit interview (Status: ${response.status}). Server may be down.`);
        }
        return;
      }

      const data = await response.json();
      if (data.success) {
        // Store that interview was submitted to prevent re-opening
        sessionStorage.setItem(`interview_${interviewId}_submitted`, 'true');
        
        // Navigate with results
        navigate("/student/mock-interview", {
          state: { results: data.results }
        });
      } else {
        console.error("Submit response:", data);
        alert("Failed to submit interview. " + (data.message || data.error || "Please try again."));
      }
    } catch (err) {
      console.error("Submit error:", err);
      
      // More detailed error message
      if (err.message.includes('Failed to fetch')) {
        alert("Cannot connect to server. Please check if backend is running on http://localhost:8000");
      } else {
        alert("Error submitting interview: " + err.message);
      }
    }
  };

  // Format time
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (!interviewId || questions.length === 0) {
    return (
      <div className="interview-session loading">
        <div className="loading-spinner">⏳ Loading Interview...</div>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const answeredCount = Object.keys(answers).filter(k => answers[k]?.trim()).length;

  return (
    <div className="interview-session ai-mode">
      {/* Hidden canvas for face detection */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Header */}
      <div className="interview-header">
        <div className="interview-info">
          <h2>🤖 AI Interview - {interviewType.replace("_", " ").toUpperCase()}</h2>
          <span className="question-counter">Question {currentQuestion + 1} / {questions.length}</span>
          <span className="difficulty-badge">{difficulty}</span>
        </div>
        <div className="interview-timer">
          <span className={`timer ${timeLeft < 300 ? "warning" : ""}`}>
            ⏱️ {formatTime(timeLeft)}
          </span>
        </div>
      </div>



      {/* Critical Violation Warning */}
      {criticalViolations > 0 && (
        <div className="critical-violation-warning" style={{
          background: 'linear-gradient(135deg, #ff4444, #ff6b6b)',
          color: 'white',
          padding: '16px 24px',
          borderRadius: '12px',
          margin: '16px',
          boxShadow: '0 8px 16px rgba(255, 68, 68, 0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          animation: 'pulse 2s infinite'
        }}>
          <span style={{ fontSize: '32px' }}>⚠️</span>
          <div>
            <strong style={{ display: 'block', fontSize: '18px', marginBottom: '4px' }}>
              Critical Violations Detected: {criticalViolations}/3
            </strong>
            <span style={{ fontSize: '14px', opacity: 0.95 }}>
              {criticalViolations >= 2 
                ? "Interview will be auto-submitted due to multiple violations!"
                : "Keep your face visible and towards the camera. More violations will stop the interview."}
            </span>
          </div>
        </div>
      )}

      {/* Main Content - 75% Camera Feed + 25% Question & Answer */}
      <div className="interview-content">
        {/* Left: 75% Camera Feed + Monitoring Panel */}
        <div className="monitoring-panel">
          {/* Video Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <h4 style={{ color: '#00ff9d', fontSize: '0.9rem', margin: '0', fontWeight: '600' }}>📹 Your Camera</h4>
            <div className={`video-preview ${isVideoMaximized ? 'maximized' : ''}`}>
            <button 
              className="maximize-btn"
              onClick={() => setIsVideoMaximized(!isVideoMaximized)}
              title={isVideoMaximized ? 'Minimize' : 'Maximize'}
            >
              {isVideoMaximized ? '⛶' : '⛶'}
            </button>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 }}>
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="preview-video"
                style={{ display: 'block' }}
              />
              {!videoStream && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)', color: '#ccc', fontSize: '0.9rem', textAlign: 'center', padding: '1rem', zIndex: 1 }}>
                  Waiting for camera access...
                </div>
              )}
            </div>
            <div className="face-status">
              <span>{faceDetectionStatus}</span>
            </div>
          </div>
          </div>

          {/* Behavior Tracking */}
          <div className="behavior-tracking">
            <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', color: '#00ff9d' }}>
              👁️ Behavior Analysis
            </h4>
            <div style={{ fontSize: '0.8rem', color: '#ddd' }}>
              <div>Head Movements: <strong>{behaviorMetrics.headMovements}</strong></div>
              <div>Eye Contact: <strong>{behaviorMetrics.eyeContact}</strong></div>
              <div>Fidgeting: <strong>{behaviorMetrics.fidgeting}</strong></div>
            </div>
          </div>

          {/* Violations Panel */}
          <div className="violations-panel">
            <h4>⚠️ Alerts ({violationsCount})</h4>
            <div className="alerts-list">
              {alerts.slice(-3).map(alert => (
                <div key={alert.id} className={`alert-item ${alert.severity}`}>
                  <div className="alert-message" style={{ fontSize: '0.8rem' }}>{alert.message}</div>
                </div>
              ))}
              {alerts.length === 0 && (
                <div className="no-alerts" style={{ padding: '1rem', fontSize: '0.85rem' }}>✅ No violations</div>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="stats-panel">
            <div className="stat-item">
              <span className="stat-label">Answered:</span>
              <span className="stat-value">{answeredCount}/{questions.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Violations:</span>
              <span className="stat-value">{violationsCount}</span>
            </div>
          </div>
        </div>

        {/* Right: 25% Question & Answer Area */}
        <div className="question-area compact">
          {/* AI Question Display */}
          <div className="ai-question-panel">
            <h3>🤖 AI Question</h3>
            <p className="question-text">{question.text}</p>
          </div>

          <div className="question-card compact">
            <div className="question-number">Q {currentQuestion + 1}/{questions.length}</div>
            <div className="answer-section compact">
              <label className="answer-label compact">📝 Response:</label>
              {question.kind === "coding" ? (
                <textarea
                  className="code-editor compact"
                  value={codeAnswers[question.id] || currentAnswer}
                  onChange={(e) => {
                    setCodeAnswers(prev => ({
                      ...prev,
                      [question.id]: e.target.value
                    }));
                    setCurrentAnswer(e.target.value);
                  }}
                  placeholder="Type code or speak..."
                  rows={6}
                />
              ) : (
                <textarea
                  className="answer-input compact"
                  value={answers[question.id] || currentAnswer}
                  onChange={(e) => {
                    setAnswers(prev => ({
                      ...prev,
                      [question.id]: e.target.value
                    }));
                    setCurrentAnswer(e.target.value);
                  }}
                  placeholder="Type answer or speak..."
                  rows={5}
                />
              )}
              
              {liveTranscript && (
                <div className="live-transcript compact">
                  <span className="transcript-label">🎤 Live:</span>
                  <span className="transcript-text">{liveTranscript}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Action Buttons at Bottom */}
      <div className="action-buttons">
        <button
          onClick={skipQuestion}
          className="btn-secondary"
          disabled={currentQuestion === questions.length - 1}
        >
          ⏭️ Skip
        </button>

        {currentQuestion < questions.length - 1 ? (
          <button onClick={handleNext} className="btn-primary">
            Next →
          </button>
        ) : (
          <button onClick={handleSubmitClick} className="btn-success">
            ✓ Submit
          </button>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="bottom-controls">
        <button
          onClick={toggleScreenShare}
          className={`control-btn ${isScreenSharing ? 'active' : ''}`}
        >
          {isScreenSharing ? "📺 Stop Sharing" : "📺 Share Screen (Optional)"}
        </button>
        
        <div className="info-text">
          ✅ Camera & microphone are active | Face detection & voice recognition enabled
        </div>
      </div>

      {/* Auto-Submit Warning Modal */}
      {showAutoSubmitWarning && (
        <div className="modal-overlay">
          <div className="modal-content warning-modal">
            <h3>⚠️ Critical Violation Detected!</h3>
            <p className="warning-text">
              Your face was not detected or you violated interview rules.
            </p>
            <p>
              <strong>Warning:</strong> If another critical violation occurs, your interview will be automatically submitted.
            </p>
            <p>
              Please correct your position immediately:
            </p>
            <ul className="warning-list">
              <li>✓ Ensure your face is clearly visible</li>
              <li>✓ Look directly at the camera</li>
              <li>✓ Stay on this tab/window</li>
              <li>✓ Improve lighting if needed</li>
            </ul>
            <div className="modal-actions">
              <button onClick={() => setShowAutoSubmitWarning(false)} className="btn-primary">
                I Understand - Continue Interview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Submit Interview?</h3>
            <p>You have answered {answeredCount} out of {questions.length} questions.</p>
            <p>Time remaining: {formatTime(timeLeft)}</p>
            {violationsCount > 0 && (
              <p className="warning-text">⚠️ {violationsCount} proctoring violations detected</p>
            )}
            {criticalViolations > 0 && (
              <p className="warning-text">🚨 {criticalViolations} critical violations detected</p>
            )}
            <div className="modal-actions">
              <button onClick={() => setShowSubmitConfirm(false)} className="btn-secondary">
                Continue Interview
              </button>
              <button onClick={confirmSubmit} className="btn-success">
                Submit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewSession;