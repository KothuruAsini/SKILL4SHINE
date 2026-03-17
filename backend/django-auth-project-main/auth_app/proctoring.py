"""
Advanced Proctoring & Anomaly Detection Module
Monitors for suspicious behaviors and generates alerts during interviews
"""

import json
import logging
from typing import Dict, List, Tuple, Optional
from datetime import datetime, timedelta
from enum import Enum

logger = logging.getLogger(__name__)


class EventSeverity(Enum):
    """Severity levels for proctoring events"""
    INFO = "info"
    WARNING = "warning"
    CRITICAL = "critical"


class EventType(Enum):
    """Types of proctoring events"""
    MULTIPLE_FACES = "multiple_faces"
    NO_FACE = "no_face"
    LOOKING_AWAY = "looking_away"
    PHONE_DETECTED = "phone_detected"
    SUSPICIOUS_HAND = "suspicious_hand_movement"
    BACKGROUND_SPEECH = "background_speech"
    BACKGROUND_NOISE = "background_noise"
    TAB_SWITCH = "tab_switch"
    COPY_PASTE = "copy_paste_attempt"
    FOCUS_LOST = "window_unfocused"
    EXTERNAL_DEVICE = "external_device"
    LOUD_SOUND = "loud_sound"
    HEAD_MISSING = "head_missing"
    KEYWORDS = "suspicious_keywords"


class VisionAnomalyDetector:
    """
    Detect visual anomalies in video stream
    Analyzes face detection, gaze direction, hand movements, etc.
    """
    
    # Tolerance for head position (degrees from center)
    GAZE_TOLERANCE = 30  # ±30 degrees acceptable
    
    # Consecutive frames threshold before triggering event
    CONSECUTIVE_FRAMES_THRESHOLD = 5
    
    def __init__(self):
        """Initialize vision detector"""
        self.frame_count = 0
        self.no_face_frames = 0
        self.looking_away_frames = 0
        self.hand_movement_frames = 0
        self.multiple_faces_count = 0
    
    def analyze_face_detection(
        self,
        detection_results: Dict,
        expected_face_count: int = 1
    ) -> Optional[Dict]:
        """
        Analyze face detection for anomalies
        
        Args:
            detection_results: Face detection output from MediaPipe/face-api
                {
                    'face_count': int,
                    'faces': [
                        {
                            'landmarks': [...],
                            'confidence': float,
                            'head_rotation': {'pitch': 0, 'yaw': 0, 'roll': 0}
                        }
                    ]
                }
            expected_face_count: Expected number of faces (default 1)
            
        Returns:
            Dictionary with event info if anomaly detected, None otherwise
        """
        face_count = detection_results.get('face_count', 0)
        
        # Check for no face
        if face_count == 0:
            self.no_face_frames += 1
            if self.no_face_frames >= self.CONSECUTIVE_FRAMES_THRESHOLD:
                return {
                    'event_type': EventType.NO_FACE.value,
                    'severity': EventSeverity.CRITICAL.value,
                    'description': "Face disappeared from camera view",
                    'metadata': {'duration_frames': self.no_face_frames},
                    'action_required': True
                }
        else:
            self.no_face_frames = 0
        
        # Check for multiple faces
        if face_count > expected_face_count:
            self.multiple_faces_count += 1
            if self.multiple_faces_count >= 2:  # Immediate alert for multiple
                return {
                    'event_type': EventType.MULTIPLE_FACES.value,
                    'severity': EventSeverity.CRITICAL.value,
                    'description': f"{face_count} faces detected. Only the candidate should be visible.",
                    'metadata': {
                        'detected_faces': face_count,
                        'expected_faces': expected_face_count
                    },
                    'action_required': True
                }
        else:
            self.multiple_faces_count = 0
        
        # Check gaze direction (head rotation)
        if face_count > 0:
            faces = detection_results.get('faces', [])
            if faces:
                rotation = faces[0].get('head_rotation', {})
                yaw = rotation.get('yaw', 0)  # left-right rotation
                pitch = rotation.get('pitch', 0)  # up-down rotation
                
                # Check if looking away significantly
                if abs(yaw) > self.GAZE_TOLERANCE or abs(pitch) > self.GAZE_TOLERANCE:
                    self.looking_away_frames += 1
                    if self.looking_away_frames >= self.CONSECUTIVE_FRAMES_THRESHOLD:
                        return {
                            'event_type': EventType.LOOKING_AWAY.value,
                            'severity': EventSeverity.WARNING.value,
                            'description': "Candidate is looking away from camera",
                            'metadata': {
                                'yaw': yaw,
                                'pitch': pitch,
                                'tolerance': self.GAZE_TOLERANCE
                            },
                            'action_required': False
                        }
                else:
                    self.looking_away_frames = 0
        
        return None
    
    def analyze_hand_movement(
        self,
        hand_landmarks: Optional[Dict],
        previous_landmarks: Optional[Dict]
    ) -> Optional[Dict]:
        """
        Detect suspicious hand movements (reaching for phone, etc.)
        
        Args:
            hand_landmarks: Current hand landmarks from MediaPipe
            previous_landmarks: Hand landmarks from previous frame
            
        Returns:
            Event dict if suspicious, None otherwise
        """
        if not hand_landmarks or not previous_landmarks:
            self.hand_movement_frames = 0
            return None
        
        # Calculate movement magnitude
        movement = 0.0
        if 'landmarks' in hand_landmarks and 'landmarks' in previous_landmarks:
            current = hand_landmarks['landmarks']
            previous = previous_landmarks['landmarks']
            
            if len(current) > 0 and len(previous) > 0:
                # Check wrist movement (first landmark)
                dx = current[0][0] - previous[0][0]
                dy = current[0][1] - previous[0][1]
                movement = (dx**2 + dy**2)**0.5
        
        # High movement could indicate phone use, writing, etc.
        if movement > 0.1:  # Threshold (tune based on your setup)
            self.hand_movement_frames += 1
            if self.hand_movement_frames >= 3:
                return {
                    'event_type': EventType.SUSPICIOUS_HAND.value,
                    'severity': EventSeverity.WARNING.value,
                    'description': "Suspicious hand movement detected",
                    'metadata': {
                        'movement_magnitude': movement,
                        'consecutive_frames': self.hand_movement_frames
                    },
                    'action_required': False
                }
        else:
            self.hand_movement_frames = 0
        
        return None
    
    def detect_object(
        self,
        object_type: str,
        detected: bool,
        confidence: float = 0.7
    ) -> Optional[Dict]:
        """
        Detect specific objects (phone, book, etc.)
        
        Args:
            object_type: Type of object ('phone', 'book', 'screen', etc.)
            detected: Whether object was detected
            confidence: Detection confidence (0-1)
            
        Returns:
            Event dict if object detected with high confidence
        """
        if detected and confidence > 0.7:
            severity = EventSeverity.CRITICAL if object_type == 'phone' else EventSeverity.WARNING
            
            return {
                'event_type': EventType.PHONE_DETECTED.value if object_type == 'phone' else EventType.SUSPICIOUS_HAND.value,
                'severity': severity.value,
                'description': f"{object_type.capitalize()} detected in view",
                'metadata': {
                    'object_type': object_type,
                    'confidence': confidence
                },
                'action_required': True if object_type == 'phone' else False
            }
        
        return None


class AudioAnomalyDetector:
    """
    Detect audio anomalies during interview
    Analyzes for background speech, unusual sounds, etc.
    """
    
    def __init__(self):
        """Initialize audio detector"""
        self.background_speech_frames = 0
        self.suspicious_keywords_found = []
    
    def analyze_audio_levels(
        self,
        audio_level: float,
        is_candidate_speaking: bool
    ) -> Optional[Dict]:
        """
        Analyze audio for anomalies
        
        Args:
            audio_level: Current audio level (0-1 normalized)
            is_candidate_speaking: Is the candidate currently speaking?
            
        Returns:
            Event dict if anomaly detected
        """
        # If candidate not speaking but there's loud audio
        if not is_candidate_speaking and audio_level > 0.7:
            return {
                'event_type': EventType.LOUD_SOUND.value,
                'severity': EventSeverity.WARNING.value,
                'description': "Unexpected loud sound detected",
                'metadata': {'audio_level': audio_level},
                'action_required': False
            }
        
        return None
    
    def detect_background_speech(
        self,
        background_speech_detected: bool,
        speaker_labels: Optional[List[str]] = None
    ) -> Optional[Dict]:
        """
        Detect background speech (other people speaking)
        
        Args:
            background_speech_detected: Whether background speech was detected
            speaker_labels: Identified speakers (optional)
            
        Returns:
            Event dict if violation detected
        """
        if background_speech_detected:
            self.background_speech_frames += 1
            
            if self.background_speech_frames >= 3:  # Multiple frames
                return {
                    'event_type': EventType.BACKGROUND_SPEECH.value,
                    'severity': EventSeverity.CRITICAL.value,
                    'description': f"Background speech detected. {len(speaker_labels or [])} other speaker(s) detected.",
                    'metadata': {
                        'speakers': speaker_labels or [],
                        'consecutive_frames': self.background_speech_frames
                    },
                    'action_required': True
                }
        else:
            self.background_speech_frames = 0
        
        return None
    
    def detect_suspicious_keywords(
        self,
        transcribed_text: str
    ) -> Optional[Dict]:
        """
        Detect suspicious keywords that might indicate cheating
        
        Args:
            transcribed_text: Background audio transcription
            
        Returns:
            Event dict if suspicious keywords found
        """
        # Common cheating indicators
        suspicious_patterns = [
            'what', 'check', 'google', 'search', 'answer', 'tell me',
            'can you help', 'what is', 'how do i', 'i dont know'
        ]
        
        text_lower = transcribed_text.lower()
        found_keywords = [
            kw for kw in suspicious_patterns if kw in text_lower
        ]
        
        if found_keywords:
            return {
                'event_type': EventType.KEYWORDS.value,
                'severity': EventSeverity.WARNING.value,
                'description': f"Suspicious keywords detected: {', '.join(found_keywords)}",
                'metadata': {'keywords': found_keywords},
                'action_required': False
            }
        
        return None


class SystemActivityMonitor:
    """
    Monitor system activity and browser behavior
    Detects tab switching, copy/paste, unusual window activity
    """
    
    def __init__(self):
        """Initialize system activity monitor"""
        self.last_focus_time = datetime.now()
        self.focus_losses = 0
        self.tab_switches = 0
    
    def monitor_window_focus(
        self,
        is_focused: bool
    ) -> Optional[Dict]:
        """
        Monitor if interview window is in focus
        
        Args:
            is_focused: Is the interview window currently focused?
            
        Returns:
            Event dict if focus lost for significant time
        """
        if not is_focused:
            time_since_focus = datetime.now() - self.last_focus_time
            
            if time_since_focus > timedelta(seconds=5):
                self.focus_losses += 1
                return {
                    'event_type': EventType.FOCUS_LOST.value,
                    'severity': EventSeverity.WARNING.value,
                    'description': "Interview window lost focus",
                    'metadata': {
                        'unfocused_seconds': time_since_focus.total_seconds(),
                        'total_focus_losses': self.focus_losses
                    },
                    'action_required': False
                }
        else:
            self.last_focus_time = datetime.now()
        
        return None
    
    def detect_tab_switch(
        self,
        current_tab_url: str,
        interview_tab_url: str
    ) -> Optional[Dict]:
        """
        Detect if user switched to different tab
        
        Args:
            current_tab_url: Currently active tab URL
            interview_tab_url: Expected interview URL
            
        Returns:
            Event dict if switched away
        """
        if current_tab_url != interview_tab_url:
            self.tab_switches += 1
            return {
                'event_type': EventType.TAB_SWITCH.value,
                'severity': EventSeverity.WARNING.value,
                'description': "User switched to different browser tab",
                'metadata': {
                    'current_tab': current_tab_url,
                    'total_switches': self.tab_switches
                },
                'action_required': False
            }
        
        return None
    
    def detect_clipboard_activity(
        self,
        clipboard_accessed: bool,
        operation: str = 'unknown'  # 'copy', 'paste', 'cut'
    ) -> Optional[Dict]:
        """
        Detect suspicious clipboard access
        
        Args:
            clipboard_accessed: Was clipboard accessed?
            operation: Type of operation
            
        Returns:
            Event dict if suspicious copy/paste activity
        """
        if clipboard_accessed and operation == 'paste':
            return {
                'event_type': EventType.COPY_PASTE.value,
                'severity': EventSeverity.WARNING.value,
                'description': f"Copy/paste activity detected ({operation})",
                'metadata': {'operation': operation},
                'action_required': False
            }
        
        return None


class ProctoringOrchestrator:
    """
    Main orchestrator combining all proctoring checks
    Manages event thresholds, aggregation, and action decisions
    """
    
    # Thresholds for automatic actions
    VIOLATION_THRESHOLDS = {
        'auto_pause': 2,  # Auto-pause after 2 critical violations
        'auto_terminate': 5,  # Auto-terminate after 5 critical violations
        'warning_on_warnings': 3,  # Show warning after 3 warning-level events
    }
    
    def __init__(self):
        """Initialize proctoring orchestrator"""
        self.vision_detector = VisionAnomalyDetector()
        self.audio_detector = AudioAnomalyDetector()
        self.system_monitor = SystemActivityMonitor()
        
        self.total_events = []
        self.critical_violations = 0
        self.warning_violations = 0
        self.session_paused = False
        self.interview_terminated = False
    
    def process_frame(
        self,
        vision_data: Dict,
        audio_data: Dict,
        system_data: Dict
    ) -> Dict:
        """
        Process single frame of data and generate proctoring decision
        
        Args:
            vision_data: Face detection and hand tracking data
            audio_data: Audio analysis data
            system_data: Browser/system activity data
            
        Returns:
            Dictionary with detected events and actions to take
        """
        events = []
        
        # Vision analysis
        face_event = self.vision_detector.analyze_face_detection(
            vision_data.get('face_detection', {})
        )
        if face_event:
            events.append(face_event)
            if face_event['severity'] == EventSeverity.CRITICAL.value:
                self.critical_violations += 1
        
        hand_event = self.vision_detector.analyze_hand_movement(
            vision_data.get('hand_landmarks'),
            vision_data.get('prev_hand_landmarks')
        )
        if hand_event:
            events.append(hand_event)
        
        # Audio analysis
        audio_level_event = self.audio_detector.analyze_audio_levels(
            audio_data.get('level', 0),
            audio_data.get('candidate_speaking', False)
        )
        if audio_level_event:
            events.append(audio_level_event)
        
        bg_speech_event = self.audio_detector.detect_background_speech(
            audio_data.get('background_speech_detected', False),
            audio_data.get('speakers', [])
        )
        if bg_speech_event:
            events.append(bg_speech_event)
            if bg_speech_event['severity'] == EventSeverity.CRITICAL.value:
                self.critical_violations += 1
        
        # System activity
        focus_event = self.system_monitor.monitor_window_focus(
            system_data.get('window_focused', True)
        )
        if focus_event:
            events.append(focus_event)
        
        tab_event = self.system_monitor.detect_tab_switch(
            system_data.get('current_tab_url', ''),
            system_data.get('interview_tab_url', '')
        )
        if tab_event:
            events.append(tab_event)
        
        # Aggregate results
        self.total_events.extend(events)
        
        # Determine action
        action = self._determine_action()
        
        return {
            'events': events,
            'action': action,
            'stats': {
                'total_events_so_far': len(self.total_events),
                'critical_violations': self.critical_violations,
                'warning_violations': self.warning_violations,
                'session_paused': self.session_paused,
                'interview_terminated': self.interview_terminated,
            }
        }
    
    def _determine_action(self) -> Dict:
        """
        Determine what action to take based on violations
        
        Returns:
            Dictionary with action details
        """
        if self.interview_terminated:
            return {
                'action': 'none',  # Already terminated
                'message': 'Interview already terminated'
            }
        
        if self.critical_violations >= self.VIOLATION_THRESHOLDS['auto_terminate']:
            self.interview_terminated = True
            return {
                'action': 'terminate_session',
                'message': f'Interview terminated due to {self.critical_violations} critical violations',
                'reason': 'Multiple critical proctoring violations detected. Interview integrity compromised.'
            }
        
        if self.critical_violations >= self.VIOLATION_THRESHOLDS['auto_pause']:
            self.session_paused = True
            return {
                'action': 'pause_session',
                'message': f'Interview paused due to {self.critical_violations} critical violations',
                'reason': 'Critical proctoring violations detected. Please resolve the issues before continuing.',
                'show_warning': True
            }
        
        if self.warning_violations >= self.VIOLATION_THRESHOLDS['warning_on_warnings']:
            return {
                'action': 'show_warning',
                'message': f'{self.warning_violations} warnings detected',
                'reason': 'Please ensure you are in a proper testing environment.',
                'is_final_warning': self.warning_violations >= 5
            }
        
        return {
            'action': 'continue',
            'message': 'Interview proceeding normally'
        }
    
    def get_proctoring_report(self) -> Dict:
        """
        Generate comprehensive proctoring report
        
        Returns:
            Dictionary with summary of all violations and alerts
        """
        critical_events = [e for e in self.total_events if e['severity'] == EventSeverity.CRITICAL.value]
        warning_events = [e for e in self.total_events if e['severity'] == EventSeverity.WARNING.value]
        
        return {
            'total_events': len(self.total_events),
            'critical_violations': len(critical_events),
            'warning_violations': len(warning_events),
            'integrity_compromised': self.critical_violations >= 2,
            'interview_terminated': self.interview_terminated,
            'session_paused': self.session_paused,
            'event_breakdown': {
                event['event_type']: len([e for e in self.total_events if e['event_type'] == event['event_type']])
                for event in self.total_events
            },
            'critical_violations_list': critical_events,
            'warning_violations_list': warning_events,
        }


def test_proctoring():
    """Test the proctoring system"""
    orchestrator = ProctoringOrchestrator()
    
    # Simulate frame with multiple faces
    vision_data = {
        'face_detection': {
            'face_count': 2,
            'faces': [
                {'landmarks': [], 'confidence': 0.95, 'head_rotation': {'pitch': 0, 'yaw': 0, 'roll': 0}},
                {'landmarks': [], 'confidence': 0.85}
            ]
        }
    }
    
    result = orchestrator.process_frame(
        vision_data,
        {'level': 0.5},
        {'window_focused': True}
    )
    
    print(f"Proctoring Result: {json.dumps(result, indent=2)}")
    print(f"\nReport: {json.dumps(orchestrator.get_proctoring_report(), indent=2)}")


if __name__ == "__main__":
    test_proctoring()
