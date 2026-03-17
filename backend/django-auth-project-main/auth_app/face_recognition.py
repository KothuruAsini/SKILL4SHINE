"""
Face Recognition & Identity Verification Module
Handles enrollment and verification of candidate faces for interview authentication
"""

import numpy as np
import base64
import json
from typing import Tuple, Dict
from scipy.spatial.distance import cosine
import logging

logger = logging.getLogger(__name__)


class FaceRecognitionEngine:
    """
    Face recognition engine for candidate identity verification
    Uses embedding-based approach (distance calculation between vectors)
    """
    
    # Similarity threshold: faces with distance < this are considered same person
    SIMILARITY_THRESHOLD = 0.35  # Can be adjusted based on accuracy vs false positives
    
    # Confidence score mapping
    CONFIDENCE_THRESHOLDS = {
        'high': 0.85,      # Very confident it's the same person
        'medium': 0.70,    # Reasonably confident
        'low': 0.50,       # Uncertain
    }
    
    @staticmethod
    def encode_embedding(embedding: np.ndarray) -> str:
        """
        Encode face embedding to base64 string for storage/transmission
        
        Args:
            embedding: Numpy array of shape (128,) or similar
            
        Returns:
            Base64 encoded string
        """
        if isinstance(embedding, str):
            # Already encoded
            return embedding
        
        # Convert to bytes and encode
        embedding_bytes = embedding.astype(np.float32).tobytes()
        return base64.b64encode(embedding_bytes).decode('utf-8')
    
    @staticmethod
    def decode_embedding(embedding_str: str) -> np.ndarray:
        """
        Decode base64 embedding string to numpy array
        
        Args:
            embedding_str: Base64 encoded embedding
            
        Returns:
            Numpy array of shape (128,) or similar
        """
        embedding_bytes = base64.b64decode(embedding_str.encode('utf-8'))
        return np.frombuffer(embedding_bytes, dtype=np.float32)
    
    @staticmethod
    def calculate_similarity(embedding1: np.ndarray, embedding2: np.ndarray) -> float:
        """
        Calculate similarity between two face embeddings using cosine distance
        
        Args:
            embedding1: First face embedding (numpy array)
            embedding2: Second face embedding (numpy array)
            
        Returns:
            Confidence score (0-1): 1.0 = identical, 0.0 = completely different
        """
        # Convert strings to arrays if needed
        if isinstance(embedding1, str):
            embedding1 = FaceRecognitionEngine.decode_embedding(embedding1)
        if isinstance(embedding2, str):
            embedding2 = FaceRecognitionEngine.decode_embedding(embedding2)
        
        # Normalize embeddings
        embedding1 = embedding1 / (np.linalg.norm(embedding1) + 1e-8)
        embedding2 = embedding2 / (np.linalg.norm(embedding2) + 1e-8)
        
        # Calculate cosine distance (0-1, lower = more similar)
        distance = cosine(embedding1, embedding2)
        
        # Convert distance to confidence (1 - distance, so higher = more similar)
        confidence = 1.0 - distance
        
        return max(0.0, min(1.0, confidence))  # Clamp to [0, 1]
    
    @staticmethod
    def verify_face(
        registered_embedding: np.ndarray,
        candidate_embedding: np.ndarray,
        threshold: float = SIMILARITY_THRESHOLD
    ) -> Tuple[bool, float, str]:
        """
        Verify if candidate's face matches registered face
        
        Args:
            registered_embedding: Enrolled face embedding from database
            candidate_embedding: Current candidate's face embedding
            threshold: Distance threshold for matching (lower = stricter)
            
        Returns:
            Tuple of (is_match: bool, confidence: 0-1, confidence_level: 'high'/'medium'/'low')
        """
        confidence = FaceRecognitionEngine.calculate_similarity(registered_embedding, candidate_embedding)
        
        # Determine confidence level
        if confidence >= FaceRecognitionEngine.CONFIDENCE_THRESHOLDS['high']:
            confidence_level = 'high'
        elif confidence >= FaceRecognitionEngine.CONFIDENCE_THRESHOLDS['medium']:
            confidence_level = 'medium'
        else:
            confidence_level = 'low'
        
        # Check if match (distance-based)
        distance = 1.0 - confidence
        is_match = distance < threshold and confidence >= FaceRecognitionEngine.CONFIDENCE_THRESHOLDS['medium']
        
        return is_match, confidence, confidence_level
    
    @staticmethod
    def generate_embedding_summary(embedding: np.ndarray) -> Dict:
        """
        Generate summary statistics about an embedding (for quality assessment)
        
        Args:
            embedding: Face embedding numpy array
            
        Returns:
            Dictionary with statistics
        """
        if isinstance(embedding, str):
            embedding = FaceRecognitionEngine.decode_embedding(embedding)
        
        return {
            'norm': float(np.linalg.norm(embedding)),
            'mean': float(np.mean(embedding)),
            'std': float(np.std(embedding)),
            'min': float(np.min(embedding)),
            'max': float(np.max(embedding)),
            'dimensionality': len(embedding),
        }


class FaceDetectionValidator:
    """
    Validate face detection results from client-side detection
    (MediaPipe, face-api.js, TensorFlow.js)
    """
    
    @staticmethod
    def validate_detection(
        detection_data: Dict,
        face_count: int = 1,
        strict: bool = False
    ) -> Tuple[bool, str]:
        """
        Validate face detection results
        
        Args:
            detection_data: Detection results from MediaPipe/face-api
            face_count: Expected number of faces (default 1)
            strict: If True, any anomaly triggers rejection
            
        Returns:
            Tuple of (is_valid: bool, message: str)
        """
        # Check face count
        if face_count != 1:
            if strict:
                return False, f"Expected 1 face, detected {face_count}"
            else:
                return False, f"Multiple faces detected ({face_count}). Please ensure only you are visible."
        
        # Check if detection data contains required fields
        required_fields = ['landmarks', 'confidence', 'box']
        for field in required_fields:
            if field not in detection_data:
                return False, f"Invalid detection data: missing {field}"
        
        # Check confidence threshold
        if detection_data.get('confidence', 0) < 0.5:
            return False, "Face detection confidence too low. Please position yourself clearly in frame."
        
        # Check face box dimensions (face should be reasonably sized)
        box = detection_data.get('box', {})
        width = box.get('width', 0)
        height = box.get('height', 0)
        
        if width < 50 or height < 50:
            return False, "Face is too small. Please move closer to camera."
        
        # Check face position (should be relatively centered)
        # This is a basic check; adjust based on your camera setup
        
        return True, "Face detection valid"
    
    @staticmethod
    def validate_multiple_faces(detection_count: int) -> Tuple[bool, str]:
        """
        Check if multiple faces are detected (proctoring)
        
        Args:
            detection_count: Number of faces detected
            
        Returns:
            Tuple of (is_single_person: bool, message: str)
        """
        if detection_count == 0:
            return False, "No face detected"
        elif detection_count == 1:
            return True, "Single person detected"
        else:
            return False, f"{detection_count} faces detected. Only the candidate should be visible."


class EnrollmentValidator:
    """
    Validate face enrollment quality for new candidates
    """
    
    @staticmethod
    def validate_enrollment_quality(
        embeddings: list,
        face_images: list = None,
        min_consistency: float = 0.75
    ) -> Tuple[bool, float, str]:
        """
        Validate that enrollment embeddings are consistent (same person)
        
        Args:
            embeddings: List of face embeddings from enrollment images
            face_images: Optional list of PIL/OpenCV images for additional checks
            min_consistency: Minimum consistency score required (0-1)
            
        Returns:
            Tuple of (is_good_enrollment: bool, consistency_score: 0-1, message: str)
        """
        if len(embeddings) < 2:
            return False, 0.0, "Need at least 2 images for enrollment"
        
        # Calculate pairwise similarities
        similarities = []
        for i in range(len(embeddings)):
            for j in range(i + 1, len(embeddings)):
                sim = FaceRecognitionEngine.calculate_similarity(embeddings[i], embeddings[j])
                similarities.append(sim)
        
        # Average consistency
        consistency_score = np.mean(similarities)
        
        if consistency_score < min_consistency:
            return False, consistency_score, (
                f"Enrollment images don't match well (consistency: {consistency_score:.2f}). "
                "Please provide photos of the same person from different angles."
            )
        
        return True, consistency_score, f"Enrollment valid (consistency: {consistency_score:.2f})"


# Example usage and testing functions
def test_face_recognition():
    """Test the face recognition engine"""
    # Create mock embeddings
    embedding1 = np.random.randn(128)
    embedding2 = embedding1 + np.random.randn(128) * 0.1  # Similar
    embedding3 = np.random.randn(128)  # Different
    
    # Test similarity
    sim1 = FaceRecognitionEngine.calculate_similarity(embedding1, embedding2)
    sim2 = FaceRecognitionEngine.calculate_similarity(embedding1, embedding3)
    
    print(f"Similarity (same person): {sim1:.3f}")
    print(f"Similarity (different person): {sim2:.3f}")
    
    # Test encoding/decoding
    encoded = FaceRecognitionEngine.encode_embedding(embedding1)
    decoded = FaceRecognitionEngine.decode_embedding(encoded)
    
    print(f"Encoding preserved: {np.allclose(embedding1, decoded)}")


if __name__ == "__main__":
    test_face_recognition()
