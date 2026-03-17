import React, { useState, useEffect, useRef } from 'react';
import './VoiceAssistantPremium.css';

const VoiceAssistant = ({ onQuestionRead, onVoiceInput, isListening, isSpeaking }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentMessage, setCurrentMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          onVoiceInput(finalTranscript);
          addMessage('user', finalTranscript);
        }
      };

      recognitionRef.current.onend = () => {
        // Recognition ended
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [onVoiceInput]);

  const addMessage = (sender, text) => {
    const newMessage = {
      id: Date.now(),
      sender,
      text,
      timestamp: new Date()
    };
    setMessages(prev => [...prev.slice(-4), newMessage]); // Keep last 5 messages
  };

  const speakMessage = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;

      // Get available voices and select a good one
      const voices = speechSynthesis.getVoices();
      const preferredVoice = voices.find(voice =>
        voice.name.includes('Google') ||
        voice.name.includes('Microsoft') ||
        voice.name.includes('Alex')
      );
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      speechSynthesis.speak(utterance);
      addMessage('assistant', text);
    }
  };

  const handleSpeakQuestion = () => {
    if (onQuestionRead) {
      const questionText = onQuestionRead();
      if (questionText) {
        speakMessage(questionText);
      }
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
    }
  };

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  return (
    <>
      {/* Floating Assistant Button */}
      <div className="voice-assistant-toggle" onClick={toggleVisibility}>
        <div className={`assistant-icon ${isListening ? 'listening' : ''} ${isSpeaking ? 'speaking' : ''}`}>
          {isListening ? '🎙️' : isSpeaking ? '🔊' : '🤖'}
        </div>
        <div className="assistant-pulse"></div>
      </div>

      {/* Assistant Panel */}
      {isVisible && (
        <div className="voice-assistant-panel">
          <div className="assistant-header">
            <h3>AI Voice Assistant</h3>
            <button className="close-assistant" onClick={toggleVisibility}>×</button>
          </div>

          <div className="assistant-status">
            <div className={`status-indicator ${isListening ? 'active' : ''}`}>
              <span className="status-dot"></span>
              {isListening ? 'Listening...' : 'Ready to listen'}
            </div>
          </div>

          <div className="assistant-controls">
            <button
              className={`control-btn speak-btn ${isSpeaking ? 'active' : ''}`}
              onClick={handleSpeakQuestion}
              disabled={isSpeaking}
            >
              <span className="btn-icon">🔊</span>
              <span>Read Question</span>
            </button>

            <button
              className={`control-btn listen-btn ${isListening ? 'active' : ''}`}
              onClick={toggleListening}
            >
              <span className="btn-icon">🎙️</span>
              <span>{isListening ? 'Stop Listening' : 'Start Voice Input'}</span>
            </button>
          </div>

          <div className="assistant-messages">
            {messages.length === 0 ? (
              <div className="no-messages">
                <p>💡 Click "Read Question" to hear the current question</p>
                <p>🎙️ Use voice input to answer questions naturally</p>
              </div>
            ) : (
              messages.map(message => (
                <div key={message.id} className={`message ${message.sender}`}>
                  <div className="message-avatar">
                    {message.sender === 'assistant' ? '🤖' : '👤'}
                  </div>
                  <div className="message-content">
                    <p>{message.text}</p>
                    <span className="message-time">
                      {message.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="assistant-tips">
            <h4>Tips for Voice Input:</h4>
            <ul>
              <li>Speak clearly and at a normal pace</li>
              <li>Pause briefly between sentences</li>
              <li>The assistant will transcribe your speech automatically</li>
              <li>You can edit the transcribed text if needed</li>
            </ul>
          </div>
        </div>
      )}
    </>
  );
};

export default VoiceAssistant;
