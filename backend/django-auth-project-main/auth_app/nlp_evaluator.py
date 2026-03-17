"""
NLP/ML Answer Evaluation Engine
Evaluates candidate answers for relevance, completeness, and quality
Uses BERT embeddings for semantic similarity and keyword analysis
"""

import re
import json
import logging
import numpy as np
from typing import Dict, List, Tuple, Set
from collections import Counter

logger = logging.getLogger(__name__)

try:
    from sentence_transformers import SentenceTransformer
    HAS_SENTENCE_TRANSFORMERS = True
except ImportError:
    HAS_SENTENCE_TRANSFORMERS = False
    logger.warning("sentence-transformers not installed. Install with: pip install sentence-transformers")


class TextPreprocessor:
    """Preprocess and normalize text for evaluation"""
    
    # Common filler words in tech interviews
    FILLER_WORDS = {
        'um', 'uh', 'aah', 'like', 'you know', 'basically', 'literally',
        'so', 'right', 'okay', 'well', 'anyway', 'actually', 'honestly'
    }
    
    STOPWORDS = {
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
        'of', 'with', 'by', 'from', 'up', 'about', 'into', 'through', 'during',
        'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
        'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can'
    }
    
    @staticmethod
    def clean_text(text: str) -> str:
        """
        Clean and normalize text
        
        Args:
            text: Raw text
            
        Returns:
            Cleaned text
        """
        # Lowercase
        text = text.lower()
        
        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text).strip()
        
        # Remove punctuation but keep important marks
        text = re.sub(r'[^\w\s\-\(\)\[\]\.]', '', text)
        
        return text
    
    @staticmethod
    def tokenize(text: str) -> List[str]:
        """Tokenize text into words"""
        return text.lower().split()
    
    @staticmethod
    def remove_stopwords(tokens: List[str]) -> List[str]:
        """Remove common stopwords"""
        return [t for t in tokens if t not in TextPreprocessor.STOPWORDS and len(t) > 2]
    
    @staticmethod
    def count_filler_words(text: str) -> int:
        """Count filler words in text"""
        text_lower = text.lower()
        count = 0
        for filler in TextPreprocessor.FILLER_WORDS:
            count += len(re.findall(r'\b' + filler + r'\b', text_lower))
        return count
    
    @staticmethod
    def extract_keywords(text: str) -> Set[str]:
        """Extract important keywords (non-stopwords)"""
        tokens = TextPreprocessor.tokenize(text)
        keywords = set(TextPreprocessor.remove_stopwords(tokens))
        # Filter very short tokens
        keywords = {k for k in keywords if len(k) > 2}
        return keywords


class KeywordMatcher:
    """Keyword matching and relevance analysis"""
    
    @staticmethod
    def match_keywords(
        candidate_text: str,
        required_keywords: List[str],
        optional_keywords: List[str] = None
    ) -> Dict:
        """
        Match keywords in candidate answer
        
        Args:
            candidate_text: Candidate's answer
            required_keywords: Keywords that must be present
            optional_keywords: Keywords for bonus points
            
        Returns:
            Dictionary with matching results
        """
        optional_keywords = optional_keywords or []
        
        candidate_keywords = TextPreprocessor.extract_keywords(candidate_text)
        text_lower = candidate_text.lower()
        
        # Check required keywords
        required_matches = {
            keyword: any(keyword.lower() in text_lower for keyword in [keyword])
            for keyword in required_keywords
        }
        
        matched_required = [k for k, v in required_matches.items() if v]
        missed_required = [k for k, v in required_matches.items() if not v]
        
        # Check optional keywords
        optional_matches = {
            keyword: any(keyword.lower() in text_lower for keyword in [keyword])
            for keyword in optional_keywords
        }
        
        matched_optional = [k for k, v in optional_matches.items() if v]
        
        return {
            'matched_required': matched_required,
            'missed_required': missed_required,
            'matched_optional': matched_optional,
            'coverage': len(matched_required) / max(len(required_keywords), 1),  # 0-1
            'optional_bonus': len(matched_optional) / max(len(optional_keywords), 1) if optional_keywords else 0,
        }


class SemanticSimilarityCalculator:
    """Calculate semantic similarity using embedding models"""
    
    def __init__(self, model_name: str = "all-MiniLM-L6-v2"):
        """
        Initialize semantic similarity calculator
        
        Args:
            model_name: HuggingFace model identifier
        """
        self.model_available = HAS_SENTENCE_TRANSFORMERS
        self.model = None
        
        if self.model_available:
            try:
                self.model = SentenceTransformer(model_name)
                logger.info(f"Loaded semantic model: {model_name}")
            except Exception as e:
                logger.error(f"Failed to load semantic model: {e}")
                self.model_available = False
    
    def calculate_similarity(self, text1: str, text2: str) -> float:
        """
        Calculate semantic similarity between two texts (0-1)
        
        Args:
            text1: First text
            text2: Second text
            
        Returns:
            Similarity score (0-1), or None if model not available
        """
        if not self.model_available or self.model is None:
            # Fallback: simple text similarity
            return self._fallback_similarity(text1, text2)
        
        try:
            embedding1 = self.model.encode(text1, convert_to_tensor=False)
            embedding2 = self.model.encode(text2, convert_to_tensor=False)
            
            # Cosine similarity
            similarity = np.dot(embedding1, embedding2) / (
                np.linalg.norm(embedding1) * np.linalg.norm(embedding2)
            )
            
            return float(np.clip(similarity, 0.0, 1.0))
        except Exception as e:
            logger.error(f"Error calculating semantic similarity: {e}")
            return self._fallback_similarity(text1, text2)
    
    @staticmethod
    def _fallback_similarity(text1: str, text2: str) -> float:
        """
        Fallback similarity using keyword overlap (when BERT not available)
        
        Args:
            text1: First text
            text2: Second text
            
        Returns:
            Similarity score (0-1)
        """
        keywords1 = TextPreprocessor.extract_keywords(text1)
        keywords2 = TextPreprocessor.extract_keywords(text2)
        
        if not keywords1 or not keywords2:
            return 0.0
        
        # Jaccard similarity
        intersection = len(keywords1 & keywords2)
        union = len(keywords1 | keywords2)
        
        return intersection / union if union > 0 else 0.0


class AnswerEvaluator:
    """Main module for evaluating candidate answers"""
    
    def __init__(self):
        """Initialize evaluator with semantic model"""
        self.semantic_calculator = SemanticSimilarityCalculator()
        self.keyword_matcher = KeywordMatcher()
    
    def evaluate_answer(
        self,
        candidate_answer: str,
        expected_answer: str,
        required_keywords: List[str],
        optional_keywords: List[str] = None,
        question_type: str = "general"
    ) -> Dict:
        """
        Comprehensively evaluate a candidate's answer
        
        Args:
            candidate_answer: What the candidate said
            expected_answer: Model/expected answer
            required_keywords: Keywords that should appear
            optional_keywords: Optional keywords for bonus points
            question_type: Type of question (technical, behavioral, etc.)
            
        Returns:
            Dictionary with evaluation scores and feedback
        """
        optional_keywords = optional_keywords or []
        
        # Calculate individual scores (0-100)
        relevance_score = self._calculate_relevance(candidate_answer, expected_answer)
        keyword_coverage = self._calculate_keyword_coverage(
            candidate_answer, required_keywords, optional_keywords
        )
        completeness_score = self._calculate_completeness(
            candidate_answer, expected_answer, required_keywords
        )
        clarity_score = self._calculate_clarity(candidate_answer)
        
        # Weight scores based on question type
        weights = self._get_score_weights(question_type)
        
        # Calculate final mark (0-100)
        final_marks = int(
            relevance_score * weights['relevance'] +
            keyword_coverage * weights['keywords'] +
            completeness_score * weights['completeness'] +
            clarity_score * weights['clarity']
        )
        
        # Generate feedback
        feedback = self._generate_feedback(
            relevance_score, keyword_coverage, completeness_score, clarity_score, required_keywords
        )
        
        # Identify strengths and weaknesses
        strengths = self._identify_strengths(final_marks, clarity_score, keyword_coverage)
        weaknesses = self._identify_weaknesses(final_marks, relevance_score, completeness_score)
        
        # Match keywords
        keyword_analysis = self.keyword_matcher.match_keywords(
            candidate_answer, required_keywords, optional_keywords
        )
        
        return {
            'relevance_score': round(relevance_score, 1),
            'keyword_coverage_score': round(keyword_coverage, 1),
            'completeness_score': round(completeness_score, 1),
            'clarity_score': round(clarity_score, 1),
            'final_marks': final_marks,
            'word_count': len(candidate_answer.split()),
            'filler_words_count': TextPreprocessor.count_filler_words(candidate_answer),
            'keywords_matched': keyword_analysis['matched_required'],
            'keywords_missed': keyword_analysis['missed_required'],
            'optional_keywords_matched': keyword_analysis['matched_optional'],
            'strengths': strengths,
            'weaknesses': weaknesses,
            'feedback': feedback,
        }
    
    def _calculate_relevance(self, candidate: str, expected: str) -> float:
        """Calculate how relevant answer is to question (0-100)"""
        if not candidate.strip():
            return 0.0
        
        similarity = self.semantic_calculator.calculate_similarity(candidate, expected)
        # Scale to 0-100
        return similarity * 100
    
    def _calculate_keyword_coverage(
        self, candidate: str, required: List[str], optional: List[str]
    ) -> float:
        """Calculate keyword coverage score (0-100)"""
        analysis = self.keyword_matcher.match_keywords(candidate, required, optional)
        
        # Base score from required keywords (60%)
        coverage_score = analysis['coverage'] * 60
        
        # Bonus from optional keywords (40%)
        bonus_score = analysis['optional_bonus'] * 40
        
        return min(100.0, coverage_score + bonus_score)
    
    def _calculate_completeness(self, candidate: str, expected: str, required: List[str]) -> float:
        """Calculate how complete the answer is (0-100)"""
        candidate_tokens = len(candidate.split())
        expected_tokens = len(expected.split())
        
        # Base: compare lengths
        length_score = min(100.0, (candidate_tokens / max(expected_tokens, 10)) * 70)
        
        # Bonus: having all required keywords
        required_count = sum(1 for kw in required if kw.lower() in candidate.lower())
        keyword_bonus = (required_count / max(len(required), 1)) * 30
        
        return min(100.0, length_score + keyword_bonus)
    
    def _calculate_clarity(self, candidate: str) -> float:
        """Calculate clarity of response (0-100)"""
        # Factors:
        # - Few filler words (positive)
        # - Proper sentence structure
        # - Word count in reasonable range
        
        filler_count = TextPreprocessor.count_filler_words(candidate)
        word_count = len(candidate.split())
        
        # Start with baseline
        clarity = 80.0
        
        # Penalize many filler words
        if filler_count > 10:
            clarity -= min(30.0, filler_count * 2)  # Max -30 points
        
        # Penalize very short or very long answers  
        if word_count < 20:
            clarity -= 20.0
        elif word_count > 500:
            clarity -= 10.0
        
        return max(0.0, clarity)
    
    @staticmethod
    def _get_score_weights(question_type: str) -> Dict[str, float]:
        """Get weighting for different question types"""
        weights = {
            'technical': {
                'relevance': 0.40,
                'keywords': 0.35,
                'completeness': 0.15,
                'clarity': 0.10,
            },
            'behavioral': {
                'relevance': 0.30,
                'keywords': 0.20,
                'completeness': 0.20,
                'clarity': 0.30,
            },
            'communication': {
                'relevance': 0.25,
                'keywords': 0.15,
                'completeness': 0.25,
                'clarity': 0.35,
            },
            'system_design': {
                'relevance': 0.35,
                'keywords': 0.30,
                'completeness': 0.25,
                'clarity': 0.10,
            },
        }
        
        return weights.get(question_type, {
            'relevance': 0.30,
            'keywords': 0.30,
            'completeness': 0.20,
            'clarity': 0.20,
        })
    
    @staticmethod
    def _generate_feedback(rel: float, kw: float, comp: float, clar: float, keywords: List) -> str:
        """Generate human-readable feedback"""
        feedback = []
        
        if rel < 50:
            feedback.append("Answer is not well-aligned with the question. Try to directly address what was asked.")
        elif rel < 70:
            feedback.append("Answer partially addresses the question. Consider being more focused.")
        else:
            feedback.append("Answer is well-aligned with the question.")
        
        if kw < 50:
            feedback.append(f"Missing important concepts. Include: {', '.join(keywords[:3])}")
        elif kw < 75:
            feedback.append("Could cover more key concepts in depth.")
        
        if comp < 50:
            feedback.append("Answer is too brief. Provide more detail and explanation.")
        elif comp < 75:
            feedback.append("Answer could be more thorough.")
        
        if clar < 60:
            feedback.append("Clarity could be improved. Reduce filler words and be more direct.")
        elif clar < 80:
            feedback.append("Communication could be clearer.")
        else:
            feedback.append("Response is clear and well-articulated.")
        
        return " ".join(feedback)
    
    @staticmethod
    def _identify_strengths(marks: int, clarity: float, keyword_cov: float) -> List[str]:
        """Identify what candidate did well"""
        strengths = []
        
        if marks >= 70:
            strengths.append("Strong overall performance on this question")
        
        if clarity >= 75:
            strengths.append("Clear and articulate communication")
        
        if keyword_cov >= 75:
            strengths.append("Good coverage of key concepts")
        
        if not strengths:
            strengths.append("Room for improvement in all areas")
        
        return strengths
    
    @staticmethod
    def _identify_weaknesses(marks: int, relevance: float, completeness: float) -> List[str]:
        """Identify areas for improvement"""
        weaknesses = []
        
        if marks < 50:
            weaknesses.append("Overall answer quality needs improvement")
        
        if relevance < 60:
            weaknesses.append("Focus on directly answering the specific question")
        
        if completeness < 60:
            weaknesses.append("Provide more detailed explanations and supporting examples")
        
        if not weaknesses:
            weaknesses.append("Minor areas for refinement")
        
        return weaknesses
    
    def score_mark_assignment(self, marks: int) -> Dict[str, any]:
        """
        Convert marks (0-100) to grade and recommendation
        
        Args:
            marks: Score 0-100
            
        Returns:
            Dictionary with grade and recommendation
        """
        if marks >= 85:
            return {
                'grade': 'A+',
                'rating': 'Excellent',
                'marks_category': 'excellent',
                'recommendation': 'Strong candidate response'
            }
        elif marks >= 70:
            return {
                'grade': 'A',
                'rating': 'Very Good',
                'marks_category': 'good',
                'recommendation': 'Good candidate response'
            }
        elif marks >= 55:
            return {
                'grade': 'B',
                'rating': 'Good',
                'marks_category': 'fair',
                'recommendation': 'Acceptable candidate response'
            }
        elif marks >= 40:
            return {
                'grade': 'C',
                'rating': 'Fair',
                'marks_category': 'poor',
                'recommendation': 'Limited understanding shown'
            }
        else:
            return {
                'grade': 'F',
                'rating': 'Poor',
                'marks_category': 'poor',
                'recommendation': 'Insufficient response'
            }


def test_evaluator():
    """Test the answer evaluator"""
    evaluator = AnswerEvaluator()
    
    # Sample question
    question = "What is the time complexity of binary search?"
    expected = (
        "Binary search has O(log n) time complexity. It divides the search space in half "
        "with each iteration. In the worst case, we need log n iterations."
    )
    answer = "It's O log n because it halves the array each time."
    
    required_keywords = [
        'O(log n)', 'binary search', 'divide', 'half', 'iterations'
    ]
    
    result = evaluator.evaluate_answer(
        answer,
        expected,
        required_keywords,
        question_type='technical'
    )
    
    print(f"Evaluation Results:")
    print(f"  Final Marks: {result['final_marks']}/100")
    print(f"  Relevance: {result['relevance_score']}")
    print(f"  Feedback: {result['feedback']}")
    print(f"  Keywords Matched: {result['keywords_matched']}")
    print(f"  Strengths: {result['strengths']}")
    print(f"  Weaknesses: {result['weaknesses']}")


if __name__ == "__main__":
    test_evaluator()
