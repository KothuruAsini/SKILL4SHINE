"""
Script to generate 20 quizzes for each course.
Each quiz will have 50 questions randomly selected from the question bank.
Run this script to populate the database with quiz data.
"""

import os
import django
import sys
import random

# Setup Django
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'auth_project.settings')
django.setup()

from django.contrib.auth import get_user_model
from auth_app.models import Course, Quiz, Question, Option

# Comprehensive questions per topic (same as original)
QUIZ_QUESTIONS = {
    # Behavioral/Interview Questions
    "Behavioral Interview Preparation": [
        {"question": "Tell me about yourself.", "difficulty": "easy", "options": [
            {"text": "Start with current role and work backwards", "is_correct": True},
            {"text": "Start from childhood", "is_correct": False},
            {"text": "List all your qualifications", "is_correct": False},
            {"text": "Talk about your hobbies only", "is_correct": False}
        ], "explanation": "A good answer should focus on your professional journey and relevant experience."},
        {"question": "What is your greatest strength?", "difficulty": "easy", "options": [
            {"text": "Choose a strength relevant to the job", "is_correct": True},
            {"text": "Say you have no weaknesses", "is_correct": False},
            {"text": "List multiple unrelated strengths", "is_correct": False},
            {"text": "Be vague and general", "is_correct": False}
        ], "explanation": "Pick a strength that aligns with the job requirements and provide examples."},
        {"question": "What is your greatest weakness?", "difficulty": "easy", "options": [
            {"text": "Mention a real weakness and how you're improving it", "is_correct": True},
            {"text": "Say you have no weaknesses", "is_correct": False},
            {"text": "Mention a strength as a weakness", "is_correct": False},
            {"text": "Say you work too hard", "is_correct": False}
        ], "explanation": "Be honest about a real weakness and show steps you're taking to improve."},
        {"question": "Why do you want to work here?", "difficulty": "easy", "options": [
            {"text": "Research the company and mention specific reasons", "is_correct": True},
            {"text": "Say you need a job", "is_correct": False},
            {"text": "Mention only salary", "is_correct": False},
            {"text": "Be generic and vague", "is_correct": False}
        ], "explanation": "Show you've researched the company and explain why it's a good fit."},
        {"question": "Where do you see yourself in 5 years?", "difficulty": "medium", "options": [
            {"text": "Show ambition while being realistic", "is_correct": True},
            {"text": "Say you want the interviewer's job", "is_correct": False},
            {"text": "Say you don't know", "is_correct": False},
            {"text": "Be overly vague", "is_correct": False}
        ], "explanation": "Show career growth ambition that aligns with the company."},
        {"question": "Tell me about a time you faced a challenge at work.", "difficulty": "medium", "options": [
            {"text": "Use the STAR method to describe a relevant challenge", "is_correct": True},
            {"text": "Blame others for the challenge", "is_correct": False},
            {"text": "Say you never face challenges", "is_correct": False},
            {"text": "Give a vague answer", "is_correct": False}
        ], "explanation": "Use the STAR method (Situation, Task, Action, Result) to structure your answer."},
        {"question": "Describe a time you worked in a team.", "difficulty": "medium", "options": [
            {"text": "Highlight your role and contribution to team success", "is_correct": True},
            {"text": "Focus only on what others did", "is_correct": False},
            {"text": "Say you prefer working alone", "is_correct": False},
            {"text": "Give a very short answer", "is_correct": False}
        ], "explanation": "Show leadership and collaboration skills."},
        {"question": "Why should we hire you?", "difficulty": "medium", "options": [
            {"text": "Highlight your unique qualifications and fit", "is_correct": True},
            {"text": "Say you need the job", "is_correct": False},
            {"text": "Repeat your resume", "is_correct": False},
            {"text": "Be overly modest", "is_correct": False}
        ], "explanation": "Focus on what makes you unique and how you can add value."},
        {"question": "What are your salary expectations?", "difficulty": "medium", "options": [
            {"text": "Research market rates and give a range", "is_correct": True},
            {"text": "Give an extremely high number", "is_correct": False},
            {"text": "Say you'll work for free", "is_correct": False},
            {"text": "Refuse to answer", "is_correct": False}
        ], "explanation": "Do your research and provide a reasonable range based on market rates."},
        {"question": "Do you have any questions for us?", "difficulty": "easy", "options": [
            {"text": "Ask thoughtful questions about the role and company", "is_correct": True},
            {"text": "Say no, you have no questions", "is_correct": False},
            {"text": "Ask only about salary", "is_correct": False},
            {"text": "Ask generic questions", "is_correct": False}
        ], "explanation": "Always have questions prepared to show your interest in the role."},
        {"question": "Describe a time you had a conflict with a coworker.", "difficulty": "medium", "options": [
            {"text": "Show how you resolved the conflict professionally", "is_correct": True},
            {"text": "Blame the coworker entirely", "is_correct": False},
            {"text": "Say you never have conflicts", "is_correct": False},
            {"text": "Gossip about the coworker", "is_correct": False}
        ], "explanation": "Show conflict resolution and communication skills."},
        {"question": "What motivates you?", "difficulty": "easy", "options": [
            {"text": "Connect your motivation to the job", "is_correct": True},
            {"text": "Say money is your only motivation", "is_correct": False},
            {"text": "Be vague", "is_correct": False},
            {"text": "Say nothing motivates you", "is_correct": False}
        ], "explanation": "Show passion for the work and alignment with the role."},
        {"question": "How do you handle stress?", "difficulty": "medium", "options": [
            {"text": "Describe healthy coping strategies", "is_correct": True},
            {"text": "Say you never get stressed", "is_correct": False},
            {"text": "Say you stress eat", "is_correct": False},
            {"text": "Blame others for your stress", "is_correct": False}
        ], "explanation": "Show you have healthy ways to manage work pressure."},
        {"question": "What is your work style?", "difficulty": "easy", "options": [
            {"text": "Describe your approach to getting work done", "is_correct": True},
            {"text": "Say you work whenever you want", "is_correct": False},
            {"text": "Be completely rigid", "is_correct": False},
            {"text": "Say you don't know", "is_correct": False}
        ], "explanation": "Show flexibility while maintaining productivity."},
        {"question": "Tell me about a time you failed.", "difficulty": "medium", "options": [
            {"text": "Describe a failure and what you learned", "is_correct": True},
            {"text": "Say you never fail", "is_correct": False},
            {"text": "Blame others for failure", "is_correct": False},
            {"text": "Describe a minor thing as a huge failure", "is_correct": False}
        ], "explanation": "Show resilience and ability to learn from mistakes."},
        {"question": "How do you prioritize your work?", "difficulty": "medium", "options": [
            {"text": "Explain your prioritization system", "is_correct": True},
            {"text": "Say you do everything at once", "is_correct": False},
            {"text": "Say you wait for instructions", "is_correct": False},
            {"text": "Be disorganized", "is_correct": False}
        ], "explanation": "Show time management and organizational skills."},
        {"question": "What are your career goals?", "difficulty": "medium", "options": [
            {"text": "Align career goals with the company", "is_correct": True},
            {"text": "Say you want to take over the company", "is_correct": False},
            {"text": "Say you have no goals", "is_correct": False},
            {"text": "Be unrealistic", "is_correct": False}
        ], "explanation": "Show ambition that aligns with the company's growth."},
        {"question": "How do you handle criticism?", "difficulty": "medium", "options": [
            {"text": "Show you accept feedback and improve", "is_correct": True},
            {"text": "Get defensive", "is_correct": False},
            {"text": "Say you never get criticized", "is_correct": False},
            {"text": "Ignore criticism", "is_correct": False}
        ], "explanation": "Show openness to feedback and personal growth."},
        {"question": "Describe your leadership style.", "difficulty": "hard", "options": [
            {"text": "Give examples of your leadership approach", "is_correct": True},
            {"text": "Say you don't lead", "is_correct": False},
            {"text": "Be authoritarian only", "is_correct": False},
            {"text": "Say you're too young to lead", "is_correct": False}
        ], "explanation": "Show your ability to lead and motivate others."},
        {"question": "What makes you unique?", "difficulty": "easy", "options": [
            {"text": "Highlight unique qualities that add value", "is_correct": True},
            {"text": "Say nothing special", "is_correct": False},
            {"text": "Copy what others say", "is_correct": False},
            {"text": "Be arrogant", "is_correct": False}
        ], "explanation": "Show what distinguishes you from other candidates."},
    ],
    
    "Interview Skills": [
        {"question": "What is the best way to prepare for an interview?", "difficulty": "easy", "options": [
            {"text": "Research the company, role, and practice answers", "is_correct": True},
            {"text": "Just show up", "is_correct": False},
            {"text": "Memorize everything", "is_correct": False},
            {"text": "Don't prepare at all", "is_correct": False}
        ], "explanation": "Proper preparation shows your interest and seriousness."},
        {"question": "What should you bring to an interview?", "difficulty": "easy", "options": [
            {"text": "Extra copies of resume, notepad, pen, questions", "is_correct": True},
            {"text": "Nothing, just yourself", "is_correct": False},
            {"text": "Your phone playing music", "is_correct": False},
            {"text": "Food and drinks", "is_correct": False}
        ], "explanation": "Be prepared with necessary materials."},
        {"question": "How early should you arrive for an interview?", "difficulty": "easy", "options": [
            {"text": "10-15 minutes early", "is_correct": True},
            {"text": "1 hour early", "is_correct": False},
            {"text": "Exactly on time or late", "is_correct": False},
            {"text": "30 minutes early is too early", "is_correct": False}
        ], "explanation": "Arriving too early can be disruptive, but being late is worse."},
        {"question": "What is good body language during interview?", "difficulty": "easy", "options": [
            {"text": "Maintain eye contact, sit straight, smile", "is_correct": True},
            {"text": "Slouch and look at floor", "is_correct": False},
            {"text": "Cross arms", "is_correct": False},
            {"text": "Look at your phone", "is_correct": False}
        ], "explanation": "Positive body language shows confidence."},
        {"question": "How should you dress for an interview?", "difficulty": "easy", "options": [
            {"text": "Dress one level above the company's dress code", "is_correct": True},
            {"text": "Wear casual clothes", "is_correct": False},
            {"text": "Wear overly formal clothes", "is_correct": False},
            {"text": "Don't worry about clothes", "is_correct": False}
        ], "explanation": "Dress appropriately to make a good first impression."},
        {"question": "What is the STAR method?", "difficulty": "medium", "options": [
            {"text": "Situation, Task, Action, Result", "is_correct": True},
            {"text": "Start, Think, Act, Review", "is_correct": False},
            {"text": "Study, Test, Apply, Repeat", "is_correct": False},
            {"text": "Something, Things, Anything, Nothing", "is_correct": False}
        ], "explanation": "STAR method helps structure behavioral answers."},
        {"question": "How do you handle difficult interview questions?", "difficulty": "medium", "options": [
            {"text": "Stay calm, take time to think, answer honestly", "is_correct": True},
            {"text": "Get angry", "is_correct": False},
            {"text": "Lie to avoid the question", "is_correct": False},
            {"text": "Walk out", "is_correct": False}
        ], "explanation": "Stay composed and handle tough questions professionally."},
        {"question": "What questions should you ask the interviewer?", "difficulty": "medium", "options": [
            {"text": "About the role, team, company culture, growth", "is_correct": True},
            {"text": "About salary only", "is_correct": False},
            {"text": "Nothing, just listen", "is_correct": False},
            {"text": "Personal questions about interviewer", "is_correct": False}
        ], "explanation": "Asking questions shows interest and helps you evaluate the role."},
        {"question": "How do you follow up after an interview?", "difficulty": "medium", "options": [
            {"text": "Send a thank you email within 24 hours", "is_correct": True},
            {"text": "Call every hour", "is_correct": False},
            {"text": "Never follow up", "is_correct": False},
            {"text": "Send a gift", "is_correct": False}
        ], "explanation": "A thank you email shows professionalism and keeps you top of mind."},
        {"question": "What is a behavioral interview?", "difficulty": "easy", "options": [
            {"text": "Asks about past experiences to predict future behavior", "is_correct": True},
            {"text": "Asks about your behavior only", "is_correct": False},
            {"text": "A test of your behavior", "is_correct": False},
            {"text": "An interview without talking", "is_correct": False}
        ], "explanation": "Behavioral questions use past experiences to gauge future performance."},
        {"question": "How do you answer 'Tell me about yourself'?", "difficulty": "medium", "options": [
            {"text": "Professional summary: present, past, and future", "is_correct": True},
            {"text": "Your entire life story", "is_correct": False},
            {"text": "Just your hobbies", "is_correct": False},
            {"text": "Your family background", "is_correct": False}
        ], "explanation": "Keep it professional and relevant to the job."},
        {"question": "What is a panel interview?", "difficulty": "easy", "options": [
            {"text": "Interview by multiple people at once", "is_correct": True},
            {"text": "An interview with a panel", "is_correct": False},
            {"text": "An interview in a panel", "is_correct": False},
            {"text": "A one-on-one interview", "is_correct": False}
        ], "explanation": "Be prepared to interact with multiple interviewers."},
        {"question": "How do you handle interview anxiety?", "difficulty": "medium", "options": [
            {"text": "Practice, prepare, deep breathing, positive mindset", "is_correct": True},
            {"text": "Don't go to the interview", "is_correct": False},
            {"text": "Take medication", "is_correct": False},
            {"text": "Pretend to be sick", "is_correct": False}
        ], "explanation": "Preparation and relaxation techniques help manage anxiety."},
        {"question": "What is a phone interview?", "difficulty": "easy", "options": [
            {"text": "Initial screening via phone before in-person", "is_correct": True},
            {"text": "An interview where you talk on phone only", "is_correct": False},
            {"text": "A test of your phone skills", "is_correct": False},
            {"text": "An interview without speaking", "is_correct": False}
        ], "explanation": "Treat phone interviews with same professionalism as in-person."},
        {"question": "How do you research a company before interview?", "difficulty": "medium", "options": [
            {"text": "Check website, social media, news, reviews", "is_correct": True},
            {"text": "Don't research at all", "is_correct": False},
            {"text": "Only check salary", "is_correct": False},
            {"text": "Make up information", "is_correct": False}
        ], "explanation": "Research shows genuine interest and helps you ask informed questions."},
        {"question": "What is a technical interview?", "difficulty": "easy", "options": [
            {"text": "Tests specific technical skills for the job", "is_correct": True},
            {"text": "An interview about technology", "is_correct": False},
            {"text": "A test of your phone", "is_correct": False},
            {"text": "An interview using technology", "is_correct": False}
        ], "explanation": "Technical interviews assess job-specific knowledge and skills."},
        {"question": "How should you end an interview?", "difficulty": "easy", "options": [
            {"text": "Thank the interviewer, express interest, ask about next steps", "is_correct": True},
            {"text": "Just walk out", "is_correct": False},
            {"text": "Ask for the job immediately", "is_correct": False},
            {"text": "Argue with the interviewer", "is_correct": False}
        ], "explanation": "End on a positive note and show enthusiasm."},
        {"question": "What is a group interview?", "difficulty": "easy", "options": [
            {"text": "Interviewed with other candidates simultaneously", "is_correct": True},
            {"text": "An interview in a group", "is_correct": False},
            {"text": "A group of interviewers", "is_correct": False},
            {"text": "An interview about groups", "is_correct": False}
        ], "explanation": "Showcase your teamwork and interpersonal skills."},
        {"question": "How do you answer salary expectation questions?", "difficulty": "medium", "options": [
            {"text": "Give a range based on research", "is_correct": True},
            {"text": "Say you need minimum wage", "is_correct": False},
            {"text": "Demand an extremely high salary", "is_correct": False},
            {"text": "Refuse to discuss", "is_correct": False}
        ], "explanation": "Be prepared with market research and a reasonable range."},
        {"question": "What is an informational interview?", "difficulty": "hard", "options": [
            {"text": "Informal meeting to learn about a career/company", "is_correct": True},
            {"text": "A formal job interview", "is_correct": False},
            {"text": "An interview for information", "is_correct": False},
            {"text": "A test of your information", "is_correct": False}
        ], "explanation": "Great for networking and learning about industries."},
    ],
    
    "Web Development": [
        {"question": "What does HTML stand for?", "difficulty": "easy", "options": [
            {"text": "Hyper Text Markup Language", "is_correct": True},
            {"text": "High Tech Modern Language", "is_correct": False},
            {"text": "Hyper Transfer Markup Language", "is_correct": False},
            {"text": "Home Tool Markup Language", "is_correct": False}
        ]},
        {"question": "Which CSS property is used to change the text color?", "difficulty": "easy", "options": [
            {"text": "text-color", "is_correct": False},
            {"text": "font-color", "is_correct": False},
            {"text": "color", "is_correct": True},
            {"text": "text-style", "is_correct": False}
        ]},
        {"question": "What is the correct way to declare a variable in JavaScript?", "difficulty": "easy", "options": [
            {"text": "variable x = 5", "is_correct": False},
            {"text": "var x = 5", "is_correct": True},
            {"text": "v x = 5", "is_correct": False},
            {"text": "int x = 5", "is_correct": False}
        ]},
        {"question": "Which HTML tag is used for the largest heading?", "difficulty": "easy", "options": [
            {"text": "<h6>", "is_correct": False},
            {"text": "<heading>", "is_correct": False},
            {"text": "<h1>", "is_correct": True},
            {"text": "<head>", "is_correct": False}
        ]},
        {"question": "What does CSS stand for?", "difficulty": "easy", "options": [
            {"text": "Creative Style Sheets", "is_correct": False},
            {"text": "Cascading Style Sheets", "is_correct": True},
            {"text": "Computer Style Sheets", "is_correct": False},
            {"text": "Colorful Style Sheets", "is_correct": False}
        ]},
        {"question": "Which JavaScript method is used to select an element by its ID?", "difficulty": "medium", "options": [
            {"text": "document.querySelector()", "is_correct": False},
            {"text": "document.getElement()", "is_correct": False},
            {"text": "document.getElementById()", "is_correct": True},
            {"text": "document.selectById()", "is_correct": False}
        ]},
        {"question": "What is the purpose of the 'flex' property in CSS?", "difficulty": "medium", "options": [
            {"text": "To create flexible tables", "is_correct": False},
            {"text": "To define flexible box layout", "is_correct": True},
            {"text": "To add flexibility to images", "is_correct": False},
            {"text": "To make text flexible", "is_correct": False}
        ]},
        {"question": "Which HTTP method is used to update existing data?", "difficulty": "medium", "options": [
            {"text": "GET", "is_correct": False},
            {"text": "POST", "is_correct": False},
            {"text": "PUT", "is_correct": True},
            {"text": "DELETE", "is_correct": False}
        ]},
        {"question": "What is React.js?", "difficulty": "easy", "options": [
            {"text": "A database", "is_correct": False},
            {"text": "A JavaScript library for building user interfaces", "is_correct": True},
            {"text": "A programming language", "is_correct": False},
            {"text": "An operating system", "is_correct": False}
        ]},
        {"question": "What is the purpose of the 'z-index' property in CSS?", "difficulty": "hard", "options": [
            {"text": "To set the zoom level", "is_correct": False},
            {"text": "To control the stacking order of elements", "is_correct": True},
            {"text": "To set the element size", "is_correct": False},
            {"text": "To add animation", "is_correct": False}
        ]},
        {"question": "Which of the following is NOT a JavaScript data type?", "difficulty": "easy", "options": [
            {"text": "String", "is_correct": False},
            {"text": "Boolean", "is_correct": False},
            {"text": "Float", "is_correct": True},
            {"text": "Undefined", "is_correct": False}
        ]},
        {"question": "What is the correct CSS syntax for making all paragraph text bold?", "difficulty": "easy", "options": [
            {"text": "p {font-weight: bold;}", "is_correct": True},
            {"text": "p {text-style: bold;}", "is_correct": False},
            {"text": "<p style='bold'>", "is_correct": False},
            {"text": "p.bold {font-weight: bold;}", "is_correct": False}
        ]},
        {"question": "Which HTML attribute is used to define inline styles?", "difficulty": "easy", "options": [
            {"text": "style", "is_correct": True},
            {"text": "class", "is_correct": False},
            {"text": "styles", "is_correct": False},
            {"text": "font", "is_correct": False}
        ]},
        {"question": "What is the purpose of the HTML <canvas> element?", "difficulty": "medium", "options": [
            {"text": "To display database records", "is_correct": False},
            {"text": "To draw graphics via scripting", "is_correct": True},
            {"text": "To create animations", "is_correct": False},
            {"text": "To embed video", "is_correct": False}
        ]},
        {"question": "Which CSS selector has the highest specificity?", "difficulty": "hard", "options": [
            {"text": "#id", "is_correct": False},
            {"text": ".class", "is_correct": False},
            {"text": "!important", "is_correct": True},
            {"text": "element", "is_correct": False}
        ]},
        {"question": "What is the output of console.log(typeof null)?", "difficulty": "medium", "options": [
            {"text": "null", "is_correct": False},
            {"text": "undefined", "is_correct": False},
            {"text": "object", "is_correct": True},
            {"text": "boolean", "is_correct": False}
        ]},
        {"question": "Which JavaScript array method creates a new array with filtered elements?", "difficulty": "medium", "options": [
            {"text": "map()", "is_correct": False},
            {"text": "filter()", "is_correct": True},
            {"text": "reduce()", "is_correct": False},
            {"text": "forEach()", "is_correct": False}
        ]},
        {"question": "What is the purpose of the HTML5 localStorage?", "difficulty": "medium", "options": [
            {"text": "To store data on the server", "is_correct": False},
            {"text": "To store data locally with no expiration", "is_correct": True},
            {"text": "To cache web pages", "is_correct": False},
            {"text": "To track user sessions", "is_correct": False}
        ]},
        {"question": "Which CSS property is used to create space between elements?", "difficulty": "easy", "options": [
            {"text": "spacing", "is_correct": False},
            {"text": "margin", "is_correct": True},
            {"text": "padding", "is_correct": False},
            {"text": "gap", "is_correct": False}
        ]},
        {"question": "What is the purpose of the 'async' keyword in JavaScript?", "difficulty": "medium", "options": [
            {"text": "To make a function synchronous", "is_correct": False},
            {"text": "To declare an asynchronous function", "is_correct": True},
            {"text": "To wait for a promise", "is_correct": False},
            {"text": "To handle errors", "is_correct": False}
        ]},
        {"question": "Which HTML tag is used to create a hyperlink?", "difficulty": "easy", "options": [
            {"text": "<link>", "is_correct": False},
            {"text": "<a>", "is_correct": True},
            {"text": "<href>", "is_correct": False},
            {"text": "<url>", "is_correct": False}
        ]},
        {"question": "What is the purpose of CSS grid layout?", "difficulty": "medium", "options": [
            {"text": "To create one-dimensional layouts", "is_correct": False},
            {"text": "To create two-dimensional layouts", "is_correct": True},
            {"text": "To animate elements", "is_correct": False},
            {"text": "To handle responsive images", "is_correct": False}
        ]},
        {"question": "Which JavaScript method is used to convert JSON string to object?", "difficulty": "easy", "options": [
            {"text": "JSON.stringify()", "is_correct": False},
            {"text": "JSON.parse()", "is_correct": True},
            {"text": "JSON.convert()", "is_correct": False},
            {"text": "JSON.toObject()", "is_correct": False}
        ]},
        {"question": "What is the purpose of the viewport meta tag?", "difficulty": "medium", "options": [
            {"text": "To set the page title", "is_correct": False},
            {"text": "To control viewport dimensions for responsive design", "is_correct": True},
            {"text": "To define page keywords", "is_correct": False},
            {"text": "To link CSS files", "is_correct": False}
        ]},
        {"question": "Which JavaScript operator is used for strict equality comparison?", "difficulty": "easy", "options": [
            {"text": "==", "is_correct": False},
            {"text": "===", "is_correct": True},
            {"text": "=", "is_correct": False},
            {"text": "!=", "is_correct": False}
        ]},
        {"question": "What is the purpose of the HTML <video> element?", "difficulty": "easy", "options": [
            {"text": "To play audio files", "is_correct": False},
            {"text": "To embed video content", "is_correct": True},
            {"text": "To record video", "is_correct": False},
            {"text": "To edit video", "is_correct": False}
        ]},
        {"question": "Which CSS property is used to change the background color?", "difficulty": "easy", "options": [
            {"text": "bgcolor", "is_correct": False},
            {"text": "background-color", "is_correct": True},
            {"text": "color", "is_correct": False},
            {"text": "background", "is_correct": False}
        ]},
        {"question": "What is the purpose of the 'let' keyword in JavaScript?", "difficulty": "easy", "options": [
            {"text": "To declare a constant", "is_correct": False},
            {"text": "To declare a block-scoped variable", "is_correct": True},
            {"text": "To create a function", "is_correct": False},
            {"text": "To define a class", "is_correct": False}
        ]},
        {"question": "Which HTML element is used to define the most important heading?", "difficulty": "easy", "options": [
            {"text": "<heading>", "is_correct": False},
            {"text": "<h6>", "is_correct": False},
            {"text": "<h1>", "is_correct": True},
            {"text": "<head>", "is_correct": False}
        ]},
        {"question": "What is the purpose of the JavaScript Promise?", "difficulty": "medium", "options": [
            {"text": "To create a new thread", "is_correct": False},
            {"text": "To handle asynchronous operations", "is_correct": True},
            {"text": "To store data", "is_correct": False},
            {"text": "To make HTTP requests", "is_correct": False}
        ]},
        {"question": "Which CSS position value positions an element relative to its nearest positioned ancestor?", "difficulty": "medium", "options": [
            {"text": "fixed", "is_correct": False},
            {"text": "absolute", "is_correct": True},
            {"text": "relative", "is_correct": False},
            {"text": "static", "is_correct": False}
        ]},
        {"question": "What is the purpose of the HTML <audio> element?", "difficulty": "easy", "options": [
            {"text": "To record audio", "is_correct": False},
            {"text": "To embed sound content", "is_correct": True},
            {"text": "To edit audio", "is_correct": False},
            {"text": "To stream audio", "is_correct": False}
        ]},
        {"question": "Which JavaScript method adds an element to the end of an array?", "difficulty": "easy", "options": [
            {"text": "push()", "is_correct": True},
            {"text": "pop()", "is_correct": False},
            {"text": "shift()", "is_correct": False},
            {"text": "unshift()", "is_correct": False}
        ]},
        {"question": "What is the purpose of the CSS 'border-radius' property?", "difficulty": "easy", "options": [
            {"text": "To add borders to elements", "is_correct": False},
            {"text": "To create rounded corners", "is_correct": True},
            {"text": "To set border color", "is_correct": False},
            {"text": "To define border style", "is_correct": False}
        ]},
        {"question": "Which HTML attribute is used to provide an alternate text for an image?", "difficulty": "easy", "options": [
            {"text": "title", "is_correct": False},
            {"text": "alt", "is_correct": True},
            {"text": "src", "is_correct": False},
            {"text": "longdesc", "is_correct": False}
        ]},
        {"question": "What is the purpose of the JavaScript 'const' keyword?", "difficulty": "easy", "options": [
            {"text": "To declare a variable", "is_correct": False},
            {"text": "To declare a constant that cannot be reassigned", "is_correct": True},
            {"text": "To create an object", "is_correct": False},
            {"text": "To define a function", "is_correct": False}
        ]},
        {"question": "Which CSS display value makes the element a flex container?", "difficulty": "medium", "options": [
            {"text": "display: block", "is_correct": False},
            {"text": "display: inline", "is_correct": False},
            {"text": "display: flex", "is_correct": True},
            {"text": "display: table", "is_correct": False}
        ]},
        {"question": "What is the purpose of the HTML <form> element?", "difficulty": "easy", "options": [
            {"text": "To display formatted text", "is_correct": False},
            {"text": "To collect user input", "is_correct": True},
            {"text": "To create a table", "is_correct": False},
            {"text": "To add images", "is_correct": False}
        ]},
        {"question": "Which JavaScript method removes the last element from an array?", "difficulty": "easy", "options": [
            {"text": "push()", "is_correct": False},
            {"text": "pop()", "is_correct": True},
            {"text": "shift()", "is_correct": False},
            {"text": "unshift()", "is_correct": False}
        ]},
        {"question": "What is the purpose of the CSS 'opacity' property?", "difficulty": "easy", "options": [
            {"text": "To set the element position", "is_correct": False},
            {"text": "To control the transparency of an element", "is_correct": True},
            {"text": "To change the color", "is_correct": False},
            {"text": "To add shadows", "is_correct": False}
        ]},
        {"question": "Which HTML element is used to create an unordered list?", "difficulty": "easy", "options": [
            {"text": "<ol>", "is_correct": False},
            {"text": "<ul>", "is_correct": True},
            {"text": "<li>", "is_correct": False},
            {"text": "<list>", "is_correct": False}
        ]},
        {"question": "What is the purpose of the JavaScript 'spread' operator (...)?", "difficulty": "medium", "options": [
            {"text": "To spread an array into function arguments", "is_correct": True},
            {"text": "To create a new array", "is_correct": False},
            {"text": "To define rest parameters", "is_correct": False},
            {"text": "To handle errors", "is_correct": False}
        ]},
        {"question": "Which CSS property is used to change the font size?", "difficulty": "easy", "options": [
            {"text": "font-style", "is_correct": False},
            {"text": "text-size", "is_correct": False},
            {"text": "font-size", "is_correct": True},
            {"text": "size", "is_correct": False}
        ]},
        {"question": "What is the purpose of the HTML <table> element?", "difficulty": "easy", "options": [
            {"text": "To create a form", "is_correct": False},
            {"text": "To display tabular data", "is_correct": True},
            {"text": "To add images", "is_correct": False},
            {"text": "To create lists", "is_correct": False}
        ]},
        {"question": "Which JavaScript method converts an object to a JSON string?", "difficulty": "easy", "options": [
            {"text": "JSON.parse()", "is_correct": False},
            {"text": "JSON.stringify()", "is_correct": True},
            {"text": "JSON.toString()", "is_correct": False},
            {"text": "JSON.convert()", "is_correct": False}
        ]},
        {"question": "What is the purpose of the CSS 'box-shadow' property?", "difficulty": "easy", "options": [
            {"text": "To change the box size", "is_correct": False},
            {"text": "To add shadow to elements", "is_correct": True},
            {"text": "To create borders", "is_correct": False},
            {"text": "To add padding", "is_correct": False}
        ]},
        {"question": "Which HTML element is used to define a division or section?", "difficulty": "easy", "options": [
            {"text": "<span>", "is_correct": False},
            {"text": "<div>", "is_correct": True},
            {"text": "<section>", "is_correct": False},
            {"text": "<group>", "is_correct": False}
        ]},
        {"question": "What is the purpose of the JavaScript arrow function?", "difficulty": "medium", "options": [
            {"text": "To create loops", "is_correct": False},
            {"text": "To provide a concise syntax for functions", "is_correct": True},
            {"text": "To handle events", "is_correct": False},
            {"text": "To define classes", "is_correct": False}
        ]},
        {"question": "What is the purpose of the CSS 'animation' property?", "difficulty": "medium", "options": [
            {"text": "To create transitions", "is_correct": False},
            {"text": "To animate elements", "is_correct": True},
            {"text": "To change colors", "is_correct": False},
            {"text": "To transform elements", "is_correct": False}
        ]},
        {"question": "Which JavaScript method is used to remove the first element from an array?", "difficulty": "easy", "options": [
            {"text": "pop()", "is_correct": False},
            {"text": "shift()", "is_correct": True},
            {"text": "unshift()", "is_correct": False},
            {"text": "splice()", "is_correct": False}
        ]},
        {"question": "What is the purpose of the HTML <meta> tag?", "difficulty": "medium", "options": [
            {"text": "To create metadata about the HTML document", "is_correct": True},
            {"text": "To add images", "is_correct": False},
            {"text": "To create links", "is_correct": False},
            {"text": "To define styles", "is_correct": False}
        ]},
        {"question": "What is the purpose of the JavaScript 'map' function?", "difficulty": "medium", "options": [
            {"text": "To filter array elements", "is_correct": False},
            {"text": "To create a new array by transforming each element", "is_correct": True},
            {"text": "To reduce array to a single value", "is_correct": False},
            {"text": "To sort array elements", "is_correct": False}
        ]},
    ],
    "Data Structures & Algorithms": [
        {"question": "What is the time complexity of accessing an element in an array by index?", "difficulty": "easy", "options": [
            {"text": "O(1)", "is_correct": True},
            {"text": "O(n)", "is_correct": False},
            {"text": "O(log n)", "is_correct": False},
            {"text": "O(n^2)", "is_correct": False}
        ]},
        {"question": "Which data structure follows LIFO (Last In First Out)?", "difficulty": "easy", "options": [
            {"text": "Queue", "is_correct": False},
            {"text": "Stack", "is_correct": True},
            {"text": "Array", "is_correct": False},
            {"text": "Linked List", "is_correct": False}
        ]},
        {"question": "What is the time complexity of searching in a binary search tree?", "difficulty": "medium", "options": [
            {"text": "O(1)", "is_correct": False},
            {"text": "O(n)", "is_correct": False},
            {"text": "O(log n)", "is_correct": True},
            {"text": "O(n^2)", "is_correct": False}
        ]},
        {"question": "Which data structure is best for implementing a priority queue?", "difficulty": "hard", "options": [
            {"text": "Array", "is_correct": False},
            {"text": "Linked List", "is_correct": False},
            {"text": "Heap", "is_correct": True},
            {"text": "Stack", "is_correct": False}
        ]},
        {"question": "What is the space complexity of a linked list?", "difficulty": "medium", "options": [
            {"text": "O(1)", "is_correct": False},
            {"text": "O(n)", "is_correct": True},
            {"text": "O(log n)", "is_correct": False},
            {"text": "O(n^2)", "is_correct": False}
        ]},
        {"question": "Which traversal visits the root node first, then left subtree, then right subtree?", "difficulty": "medium", "options": [
            {"text": "Inorder", "is_correct": False},
            {"text": "Preorder", "is_correct": True},
            {"text": "Postorder", "is_correct": False},
            {"text": "Level order", "is_correct": False}
        ]},
        {"question": "What is a hash table?", "difficulty": "easy", "options": [
            {"text": "A type of tree", "is_correct": False},
            {"text": "A data structure that maps keys to values using a hash function", "is_correct": True},
            {"text": "A sorting algorithm", "is_correct": False},
            {"text": "A type of queue", "is_correct": False}
        ]},
        {"question": "What is the worst-case time complexity of QuickSort?", "difficulty": "hard", "options": [
            {"text": "O(n log n)", "is_correct": False},
            {"text": "O(n)", "is_correct": False},
            {"text": "O(n^2)", "is_correct": True},
            {"text": "O(log n)", "is_correct": False}
        ]},
        {"question": "Which algorithm is used to find the shortest path in a weighted graph?", "difficulty": "medium", "options": [
            {"text": "BFS", "is_correct": False},
            {"text": "DFS", "is_correct": False},
            {"text": "Dijkstra's algorithm", "is_correct": True},
            {"text": "Binary Search", "is_correct": False}
        ]},
        {"question": "What is a doubly linked list?", "difficulty": "easy", "options": [
            {"text": "A list with two head pointers", "is_correct": False},
            {"text": "A list where each node has pointers to both next and previous nodes", "is_correct": True},
            {"text": "A list that can be traversed in two directions", "is_correct": False},
            {"text": "A list with two tail pointers", "is_correct": False}
        ]},
        {"question": "What is the time complexity of inserting at the beginning of an array?", "difficulty": "easy", "options": [
            {"text": "O(1)", "is_correct": False},
            {"text": "O(n)", "is_correct": True},
            {"text": "O(log n)", "is_correct": False},
            {"text": "O(n^2)", "is_correct": False}
        ]},
        {"question": "Which data structure uses FIFO (First In First Out)?", "difficulty": "easy", "options": [
            {"text": "Stack", "is_correct": False},
            {"text": "Queue", "is_correct": True},
            {"text": "Array", "is_correct": False},
            {"text": "Tree", "is_correct": False}
        ]},
        {"question": "What is the height of a balanced binary search tree with n nodes?", "difficulty": "medium", "options": [
            {"text": "O(n)", "is_correct": False},
            {"text": "O(log n)", "is_correct": True},
            {"text": "O(1)", "is_correct": False},
            {"text": "O(n log n)", "is_correct": False}
        ]},
        {"question": "Which sorting algorithm has the best average-case time complexity?", "difficulty": "medium", "options": [
            {"text": "Bubble Sort", "is_correct": False},
            {"text": "Quick Sort", "is_correct": True},
            {"text": "Insertion Sort", "is_correct": False},
            {"text": "Selection Sort", "is_correct": False}
        ]},
        {"question": "What is a graph?", "difficulty": "easy", "options": [
            {"text": "A linear data structure", "is_correct": False},
            {"text": "A collection of nodes connected by edges", "is_correct": True},
            {"text": "A hierarchical structure", "is_correct": False},
            {"text": "A type of array", "is_correct": False}
        ]},
        {"question": "What is the time complexity of searching in a hash table?", "difficulty": "medium", "options": [
            {"text": "O(1) average", "is_correct": True},
            {"text": "O(n)", "is_correct": False},
            {"text": "O(log n)", "is_correct": False},
            {"text": "O(n^2)", "is_correct": False}
        ]},
        {"question": "Which traversal visits left subtree, root, then right subtree?", "difficulty": "medium", "options": [
            {"text": "Preorder", "is_correct": False},
            {"text": "Inorder", "is_correct": True},
            {"text": "Postorder", "is_correct": False},
            {"text": "Level order", "is_correct": False}
        ]},
        {"question": "What is a binary tree?", "difficulty": "easy", "options": [
            {"text": "A tree with only two nodes", "is_correct": False},
            {"text": "A tree where each node has at most two children", "is_correct": True},
            {"text": "A tree with two roots", "is_correct": False},
            {"text": "A tree stored in an array", "is_correct": False}
        ]},
        {"question": "What is the worst-case time complexity of binary search?", "difficulty": "medium", "options": [
            {"text": "O(1)", "is_correct": False},
            {"text": "O(n)", "is_correct": False},
            {"text": "O(log n)", "is_correct": True},
            {"text": "O(n log n)", "is_correct": False}
        ]},
        {"question": "Which data structure is used in BFS (Breadth-First Search)?", "difficulty": "medium", "options": [
            {"text": "Stack", "is_correct": False},
            {"text": "Queue", "is_correct": True},
            {"text": "Array", "is_correct": False},
            {"text": "Heap", "is_correct": False}
        ]},
        {"question": "What is a heap?", "difficulty": "medium", "options": [
            {"text": "A type of array", "is_correct": False},
            {"text": "A complete binary tree with heap property", "is_correct": True},
            {"text": "A linked list", "is_correct": False},
            {"text": "A graph", "is_correct": False}
        ]},
        {"question": "What is the time complexity of inserting into a linked list at the end?", "difficulty": "easy", "options": [
            {"text": "O(1)", "is_correct": False},
            {"text": "O(n)", "is_correct": True},
            {"text": "O(log n)", "is_correct": False},
            {"text": "O(1) if tail pointer exists", "is_correct": False}
        ]},
        {"question": "Which algorithm uses divide and conquer approach?", "difficulty": "medium", "options": [
            {"text": "Bubble Sort", "is_correct": False},
            {"text": "Merge Sort", "is_correct": True},
            {"text": "Selection Sort", "is_correct": False},
            {"text": "Linear Search", "is_correct": False}
        ]},
        {"question": "What is a spanning tree?", "difficulty": "hard", "options": [
            {"text": "A tree with cycles", "is_correct": False},
            {"text": "A subgraph that is a tree and includes all vertices", "is_correct": True},
            {"text": "A binary tree", "is_correct": False},
            {"text": "A tree with weighted edges", "is_correct": False}
        ]},
        {"question": "What is the time complexity of enqueue operation in a queue?", "difficulty": "easy", "options": [
            {"text": "O(1)", "is_correct": True},
            {"text": "O(n)", "is_correct": False},
            {"text": "O(log n)", "is_correct": False},
            {"text": "O(n^2)", "is_correct": False}
        ]},
        {"question": "Which data structure is used in DFS (Depth-First Search)?", "difficulty": "medium", "options": [
            {"text": "Queue", "is_correct": False},
            {"text": "Stack", "is_correct": True},
            {"text": "Array", "is_correct": False},
            {"text": "Heap", "is_correct": False}
        ]},
        {"question": "What is the purpose of a graph adjacency matrix?", "difficulty": "medium", "options": [
            {"text": "To store edges efficiently for sparse graphs", "is_correct": False},
            {"text": "To represent graph using 2D array", "is_correct": True},
            {"text": "To find shortest path", "is_correct": False},
            {"text": "To implement BFS", "is_correct": False}
        ]},
        {"question": "What is a balanced binary search tree?", "difficulty": "medium", "options": [
            {"text": "A tree with equal left and right subtrees", "is_correct": False},
            {"text": "A tree where heights of left and right subtrees differ by at most 1", "is_correct": True},
            {"text": "A tree with no nodes", "is_correct": False},
            {"text": "A complete binary tree", "is_correct": False}
        ]},
        {"question": "What is the time complexity of bubble sort in worst case?", "difficulty": "easy", "options": [
            {"text": "O(n)", "is_correct": False},
            {"text": "O(n^2)", "is_correct": True},
            {"text": "O(log n)", "is_correct": False},
            {"text": "O(n log n)", "is_correct": False}
        ]},
        {"question": "Which data structure is used to implement recursion?", "difficulty": "easy", "options": [
            {"text": "Queue", "is_correct": False},
            {"text": "Stack", "is_correct": True},
            {"text": "Array", "is_correct": False},
            {"text": "Tree", "is_correct": False}
        ]},
        {"question": "What is a trie data structure used for?", "difficulty": "hard", "options": [
            {"text": "Sorting numbers", "is_correct": False},
            {"text": "Efficient string operations like prefix search", "is_correct": True},
            {"text": "Graph traversal", "is_correct": False},
            {"text": "Heap operations", "is_correct": False}
        ]},
        {"question": "What is the space complexity of merge sort?", "difficulty": "medium", "options": [
            {"text": "O(1)", "is_correct": False},
            {"text": "O(n)", "is_correct": True},
            {"text": "O(log n)", "is_correct": False},
            {"text": "O(n^2)", "is_correct": False}
        ]},
        {"question": "What is the difference between a tree and a graph?", "difficulty": "easy", "options": [
            {"text": "Trees have cycles, graphs don't", "is_correct": False},
            {"text": "Trees are connected acyclic graphs", "is_correct": True},
            {"text": "Graphs are linear, trees are hierarchical", "is_correct": False},
            {"text": "There is no difference", "is_correct": False}
        ]},
        {"question": "What is a segment tree used for?", "difficulty": "hard", "options": [
            {"text": "Sorting", "is_correct": False},
            {"text": "Range queries and updates", "is_correct": True},
            {"text": "String matching", "is_correct": False},
            {"text": "Graph algorithms", "is_correct": False}
        ]},
        {"question": "What is the time complexity of deleting from the beginning of a linked list?", "difficulty": "easy", "options": [
            {"text": "O(1)", "is_correct": True},
            {"text": "O(n)", "is_correct": False},
            {"text": "O(log n)", "is_correct": False},
            {"text": "O(n^2)", "is_correct": False}
        ]},
        {"question": "Which algorithm finds minimum spanning tree?", "difficulty": "hard", "options": [
            {"text": "Dijkstra's algorithm", "is_correct": False},
            {"text": "Kruskal's algorithm", "is_correct": True},
            {"text": "Bellman-Ford algorithm", "is_correct": False},
            {"text": "Floyd-Warshall algorithm", "is_correct": False}
        ]},
        {"question": "What is a self-balancing binary search tree?", "difficulty": "medium", "options": [
            {"text": "A tree that automatically maintains balance after insertions/deletions", "is_correct": True},
            {"text": "A tree with equal subtrees", "is_correct": False},
            {"text": "A complete binary tree", "is_correct": False},
            {"text": "A binary tree with no left child", "is_correct": False}
        ]},
        {"question": "What is the purpose of indexing in databases?", "difficulty": "medium", "options": [
            {"text": "To organize tables", "is_correct": False},
            {"text": "To improve query speed", "is_correct": True},
            {"text": "To create backups", "is_correct": False},
            {"text": "To encrypt data", "is_correct": False}
        ]},
        {"question": "What is a B-tree?", "difficulty": "hard", "options": [
            {"text": "A binary tree", "is_correct": False},
            {"text": "A self-balancing tree data structure that maintains sorted data", "is_correct": True},
            {"text": "A tree with two roots", "is_correct": False},
            {"text": "A simple linked list", "is_correct": False}
        ]},
        {"question": "What is the time complexity of searching in a sorted array using binary search?", "difficulty": "easy", "options": [
            {"text": "O(n)", "is_correct": False},
            {"text": "O(log n)", "is_correct": True},
            {"text": "O(1)", "is_correct": False},
            {"text": "O(n^2)", "is_correct": False}
        ]},
        {"question": "What is a directed acyclic graph (DAG)?", "difficulty": "medium", "options": [
            {"text": "A graph with cycles", "is_correct": False},
            {"text": "A directed graph without cycles", "is_correct": True},
            {"text": "An undirected graph", "is_correct": False},
            {"text": "A complete graph", "is_correct": False}
        ]},
        {"question": "What is topological sorting used for?", "difficulty": "hard", "options": [
            {"text": "Finding shortest path", "is_correct": False},
            {"text": "Ordering vertices in a directed acyclic graph", "is_correct": True},
            {"text": "Sorting arrays", "is_correct": False},
            {"text": "Searching in trees", "is_correct": False}
        ]},
        {"question": "What is the average time complexity of hash table operations?", "difficulty": "medium", "options": [
            {"text": "O(1)", "is_correct": True},
            {"text": "O(n)", "is_correct": False},
            {"text": "O(log n)", "is_correct": False},
            {"text": "O(n^2)", "is_correct": False}
        ]},
        {"question": "What is a red-black tree?", "difficulty": "hard", "options": [
            {"text": "A tree with red and black nodes randomly", "is_correct": False},
            {"text": "A self-balancing binary search tree with color properties", "is_correct": True},
            {"text": "A binary tree with only red nodes", "is_correct": False},
            {"text": "A graph data structure", "is_correct": False}
        ]},
        {"question": "What is the purpose of a priority queue?", "difficulty": "medium", "options": [
            {"text": "To process elements in FIFO order", "is_correct": False},
            {"text": "To process elements based on priority", "is_correct": True},
            {"text": "To sort elements", "is_correct": False},
            {"text": "To search elements", "is_correct": False}
        ]},
        {"question": "What is the difference between array and linked list?", "difficulty": "easy", "options": [
            {"text": "Arrays store elements contiguously, linked lists store elements with pointers", "is_correct": True},
            {"text": "Linked lists are faster than arrays", "is_correct": False},
            {"text": "Arrays cannot store primitives", "is_correct": False},
            {"text": "There is no difference", "is_correct": False}
        ]},
        {"question": "What is the time complexity of merge sort in all cases?", "difficulty": "medium", "options": [
            {"text": "O(n)", "is_correct": False},
            {"text": "O(n log n)", "is_correct": True},
            {"text": "O(n^2)", "is_correct": False},
            {"text": "O(log n)", "is_correct": False}
        ]},
        {"question": "Which data structure is used to implement LRU cache?", "difficulty": "hard", "options": [
            {"text": "Array", "is_correct": False},
            {"text": "Stack", "is_correct": False},
            {"text": "Hash Map + Doubly Linked List", "is_correct": True},
            {"text": "Queue", "is_correct": False}
        ]},
    ],
    "Python Programming": [
        {"question": "What is the correct way to create a list in Python?", "difficulty": "easy", "options": [
            {"text": "list = (1, 2, 3)", "is_correct": False},
            {"text": "list = [1, 2, 3]", "is_correct": True},
            {"text": "list = {1, 2, 3}", "is_correct": False},
            {"text": "list = <1, 2, 3>", "is_correct": False}
        ]},
        {"question": "What is the output of print(type([]))?", "difficulty": "easy", "options": [
            {"text": "<class 'tuple'>", "is_correct": False},
            {"text": "<class 'dict'>", "is_correct": False},
            {"text": "<class 'list'>", "is_correct": True},
            {"text": "<class 'set'>", "is_correct": False}
        ]},
        {"question": "Which method is used to add an element to the end of a list?", "difficulty": "easy", "options": [
            {"text": "add()", "is_correct": False},
            {"text": "append()", "is_correct": True},
            {"text": "insert()", "is_correct": False},
            {"text": "extend()", "is_correct": False}
        ]},
        {"question": "What is a lambda function in Python?", "difficulty": "medium", "options": [
            {"text": "A named function", "is_correct": False},
            {"text": "An anonymous function", "is_correct": True},
            {"text": "A recursive function", "is_correct": False},
            {"text": "A generator function", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'self' in Python class methods?", "difficulty": "easy", "options": [
            {"text": "To reference the class itself", "is_correct": False},
            {"text": "To reference the instance of the class", "is_correct": True},
            {"text": "To create a new instance", "is_correct": False},
            {"text": "To define private methods", "is_correct": False}
        ]},
        {"question": "What is a decorator in Python?", "difficulty": "hard", "options": [
            {"text": "A way to comment code", "is_correct": False},
            {"text": "A function that modifies the behavior of another function", "is_correct": True},
            {"text": "A debugging tool", "is_correct": False},
            {"text": "A type of variable", "is_correct": False}
        ]},
        {"question": "What is the difference between '==' and 'is'?", "difficulty": "medium", "options": [
            {"text": "They are the same", "is_correct": False},
            {"text": "'==' compares value, 'is' compares identity", "is_correct": True},
            {"text": "'is' compares value, '==' compares identity", "is_correct": False},
            {"text": "'is' is used for numbers only", "is_correct": False}
        ]},
        {"question": "What is a generator in Python?", "difficulty": "hard", "options": [
            {"text": "A function that returns an iterator", "is_correct": True},
            {"text": "A type of class", "is_correct": False},
            {"text": "A debugging tool", "is_correct": False},
            {"text": "A type of variable", "is_correct": False}
        ]},
        {"question": "What is the purpose of '__init__' in a Python class?", "difficulty": "easy", "options": [
            {"text": "To delete the object", "is_correct": False},
            {"text": "To initialize the object when created", "is_correct": True},
            {"text": "To import modules", "is_correct": False},
            {"text": "To define private variables", "is_correct": False}
        ]},
        {"question": "What is list comprehension?", "difficulty": "medium", "options": [
            {"text": "A way to delete list elements", "is_correct": False},
            {"text": "A concise way to create lists", "is_correct": True},
            {"text": "A method to sort lists", "is_correct": False},
            {"text": "A way to copy lists", "is_correct": False}
        ]},
        {"question": "What is the output of len([1, 2, 3])?", "difficulty": "easy", "options": [
            {"text": "2", "is_correct": False},
            {"text": "3", "is_correct": True},
            {"text": "4", "is_correct": False},
            {"text": "1", "is_correct": False}
        ]},
        {"question": "Which Python keyword is used to define a function?", "difficulty": "easy", "options": [
            {"text": "function", "is_correct": False},
            {"text": "def", "is_correct": True},
            {"text": "func", "is_correct": False},
            {"text": "define", "is_correct": False}
        ]},
        {"question": "What is a tuple in Python?", "difficulty": "easy", "options": [
            {"text": "A mutable sequence", "is_correct": False},
            {"text": "An immutable sequence", "is_correct": True},
            {"text": "A set of unique elements", "is_correct": False},
            {"text": "A dictionary", "is_correct": False}
        ]},
        {"question": "What is the output of 2 ** 3 in Python?", "difficulty": "easy", "options": [
            {"text": "6", "is_correct": False},
            {"text": "8", "is_correct": True},
            {"text": "9", "is_correct": False},
            {"text": "5", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'import' in Python?", "difficulty": "easy", "options": [
            {"text": "To export functions", "is_correct": False},
            {"text": "To bring in modules and packages", "is_correct": True},
            {"text": "To create variables", "is_correct": False},
            {"text": "To define classes", "is_correct": False}
        ]},
        {"question": "What is a dictionary in Python?", "difficulty": "easy", "options": [
            {"text": "An ordered collection", "is_correct": False},
            {"text": "A collection of key-value pairs", "is_correct": True},
            {"text": "A set of unique elements", "is_correct": False},
            {"text": "A type of list", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'try' and 'except' in Python?", "difficulty": "medium", "options": [
            {"text": "To define loops", "is_correct": False},
            {"text": "To handle exceptions", "is_correct": True},
            {"text": "To define functions", "is_correct": False},
            {"text": "To create classes", "is_correct": False}
        ]},
        {"question": "What is the output of bool([])?", "difficulty": "medium", "options": [
            {"text": "True", "is_correct": False},
            {"text": "False", "is_correct": True},
            {"text": "Error", "is_correct": False},
            {"text": "None", "is_correct": False}
        ]},
        {"question": "What is a set in Python?", "difficulty": "easy", "options": [
            {"text": "An ordered collection", "is_correct": False},
            {"text": "An unordered collection of unique elements", "is_correct": True},
            {"text": "A key-value pair", "is_correct": False},
            {"text": "A type of tuple", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'range()' function?", "difficulty": "easy", "options": [
            {"text": "To generate a sequence of numbers", "is_correct": True},
            {"text": "To find the range of a list", "is_correct": False},
            {"text": "To create a list", "is_correct": False},
            {"text": "To sort elements", "is_correct": False}
        ]},
        {"question": "What is inheritance in Python?", "difficulty": "medium", "options": [
            {"text": "A way to hide data", "is_correct": False},
            {"text": "A way to create new classes from existing classes", "is_correct": True},
            {"text": "A way to import modules", "is_correct": False},
            {"text": "A way to define functions", "is_correct": False}
        ]},
        {"question": "What is the output of 'hello'.upper()?", "difficulty": "easy", "options": [
            {"text": "hello", "is_correct": False},
            {"text": "HELLO", "is_correct": True},
            {"text": "Hello", "is_correct": False},
            {"text": "HELLO ", "is_correct": False}
        ]},
        {"question": "What is a module in Python?", "difficulty": "easy", "options": [
            {"text": "A type of function", "is_correct": False},
            {"text": "A file containing Python code", "is_correct": True},
            {"text": "A class", "is_correct": False},
            {"text": "A variable", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'self' parameter in methods?", "difficulty": "easy", "options": [
            {"text": "To reference the class", "is_correct": False},
            {"text": "To reference the current instance", "is_correct": True},
            {"text": "To create a new object", "is_correct": False},
            {"text": "To delete an object", "is_correct": False}
        ]},
        {"question": "What is polymorphism in Python?", "difficulty": "medium", "options": [
            {"text": "A way to hide data", "is_correct": False},
            {"text": "The ability to take many forms", "is_correct": True},
            {"text": "A type of inheritance", "is_correct": False},
            {"text": "A way to create classes", "is_correct": False}
        ]},
        {"question": "What is the output of type(42)?", "difficulty": "easy", "options": [
            {"text": "<class 'float'>", "is_correct": False},
            {"text": "<class 'int'>", "is_correct": True},
            {"text": "<class 'str'>", "is_correct": False},
            {"text": "<class 'number'>", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'pass' statement in Python?", "difficulty": "easy", "options": [
            {"text": "To skip iteration", "is_correct": False},
            {"text": "To do nothing, used as placeholder", "is_correct": True},
            {"text": "To exit a loop", "is_correct": False},
            {"text": "To continue to next iteration", "is_correct": False}
        ]},
        {"question": "What is encapsulation in Python?", "difficulty": "medium", "options": [
            {"text": "A way to inherit classes", "is_correct": False},
            {"text": "Bundling data and methods together", "is_correct": True},
            {"text": "A type of polymorphism", "is_correct": False},
            {"text": "A debugging technique", "is_correct": False}
        ]},
        {"question": "What is the output of 'Python'[0]?", "difficulty": "easy", "options": [
            {"text": "P", "is_correct": True},
            {"text": "y", "is_correct": False},
            {"text": "Python", "is_correct": False},
            {"text": "Error", "is_correct": False}
        ]},
        {"question": "What is a virtual environment in Python?", "difficulty": "medium", "options": [
            {"text": "A type of class", "is_correct": False},
            {"text": "An isolated Python environment", "is_correct": True},
            {"text": "A way to create objects", "is_correct": False},
            {"text": "A debugging tool", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'pip' in Python?", "difficulty": "easy", "options": [
            {"text": "To write Python code", "is_correct": False},
            {"text": "To install Python packages", "is_correct": True},
            {"text": "To run Python scripts", "is_correct": False},
            {"text": "To debug code", "is_correct": False}
        ]},
        {"question": "What is an exception in Python?", "difficulty": "easy", "options": [
            {"text": "A type of variable", "is_correct": False},
            {"text": "An error that occurs during execution", "is_correct": True},
            {"text": "A type of function", "is_correct": False},
            {"text": "A type of class", "is_correct": False}
        ]},
        {"question": "What is the output of 10 // 3?", "difficulty": "easy", "options": [
            {"text": "3.33", "is_correct": False},
            {"text": "3", "is_correct": True},
            {"text": "4", "is_correct": False},
            {"text": "1", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'yield' in Python?", "difficulty": "hard", "options": [
            {"text": "To return a value from a function", "is_correct": False},
            {"text": "To produce a value in a generator", "is_correct": True},
            {"text": "To skip execution", "is_correct": False},
            {"text": "To raise an exception", "is_correct": False}
        ]},
        {"question": "What is the difference between 'append' and 'extend' in lists?", "difficulty": "medium", "options": [
            {"text": "They are the same", "is_correct": False},
            {"text": "append adds one element, extend adds multiple elements", "is_correct": True},
            {"text": "extend adds one element, append adds multiple", "is_correct": False},
            {"text": "append is faster than extend", "is_correct": False}
        ]},
        {"question": "What is a class in Python?", "difficulty": "easy", "options": [
            {"text": "A type of variable", "is_correct": False},
            {"text": "A blueprint for creating objects", "is_correct": True},
            {"text": "A type of function", "is_correct": False},
            {"text": "A type of module", "is_correct": False}
        ]},
        {"question": "What is method overloading?", "difficulty": "hard", "options": [
            {"text": "Using the same method name with different parameters", "is_correct": True},
            {"text": "Overriding a parent class method", "is_correct": False},
            {"text": "Creating multiple classes", "is_correct": False},
            {"text": "Defining multiple functions", "is_correct": False}
        ]},
        {"question": "What is the output of 'hello' + 'world'?", "difficulty": "easy", "options": [
            {"text": "helloworld", "is_correct": True},
            {"text": "hello world", "is_correct": False},
            {"text": "hello+world", "is_correct": False},
            {"text": "Error", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'with' statement in Python?", "difficulty": "medium", "options": [
            {"text": "To define a context manager", "is_correct": True},
            {"text": "To create a loop", "is_correct": False},
            {"text": "To handle exceptions", "is_correct": False},
            {"text": "To define a class", "is_correct": False}
        ]},
        {"question": "What is a package in Python?", "difficulty": "easy", "options": [
            {"text": "A single Python file", "is_correct": False},
            {"text": "A directory of modules", "is_correct": True},
            {"text": "A type of class", "is_correct": False},
            {"text": "A type of function", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'raise' in Python?", "difficulty": "medium", "options": [
            {"text": "To create an exception", "is_correct": True},
            {"text": "To catch an exception", "is_correct": False},
            {"text": "To define a function", "is_correct": False},
            {"text": "To import a module", "is_correct": False}
        ]},
        {"question": "What is the output of sorted([3, 1, 2])?", "difficulty": "easy", "options": [
            {"text": "[3, 1, 2]", "is_correct": False},
            {"text": "[1, 2, 3]", "is_correct": True},
            {"text": "[2, 1, 3]", "is_correct": False},
            {"text": "Error", "is_correct": False}
        ]},
        {"question": "What is a closure in Python?", "difficulty": "hard", "options": [
            {"text": "A way to close files", "is_correct": False},
            {"text": "A function that captures variables from its enclosing scope", "is_correct": True},
            {"text": "A type of exception", "is_correct": False},
            {"text": "A type of class", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'global' keyword?", "difficulty": "medium", "options": [
            {"text": "To define a global variable inside a function", "is_correct": True},
            {"text": "To import global modules", "is_correct": False},
            {"text": "To create a class variable", "is_correct": False},
            {"text": "To define a global function", "is_correct": False}
        ]},
        {"question": "What is the output of min([4, 2, 7])?", "difficulty": "easy", "options": [
            {"text": "7", "is_correct": False},
            {"text": "2", "is_correct": True},
            {"text": "4", "is_correct": False},
            {"text": "Error", "is_correct": False}
        ]},
        {"question": "What is multiple inheritance in Python?", "difficulty": "medium", "options": [
            {"text": "Inheriting from one parent class", "is_correct": False},
            {"text": "Inheriting from multiple parent classes", "is_correct": True},
            {"text": "Creating multiple child classes", "is_correct": False},
            {"text": "Defining multiple classes", "is_correct": False}
        ]},
        {"question": "What is the purpose of '@staticmethod' decorator?", "difficulty": "hard", "options": [
            {"text": "To define a method that belongs to the class, not instance", "is_correct": True},
            {"text": "To create a static variable", "is_correct": False},
            {"text": "To define a class method", "is_correct": False},
            {"text": "To import static methods", "is_correct": False}
        ]},
        {"question": "What is the output of max([4, 2, 7])?", "difficulty": "easy", "options": [
            {"text": "7", "is_correct": True},
            {"text": "2", "is_correct": False},
            {"text": "4", "is_correct": False},
            {"text": "Error", "is_correct": False}
        ]},
        {"question": "What is the purpose of '__str__' method?", "difficulty": "medium", "options": [
            {"text": "To create a new string", "is_correct": False},
            {"text": "To return string representation of object", "is_correct": True},
            {"text": "To convert to integer", "is_correct": False},
            {"text": "To delete an object", "is_correct": False}
        ]},
        {"question": "What is the difference between deep and shallow copy?", "difficulty": "hard", "options": [
            {"text": "They are the same", "is_correct": False},
            {"text": "Deep copy creates independent copies, shallow copy shares references", "is_correct": True},
            {"text": "Shallow copy creates independent copies", "is_correct": False},
            {"text": "Deep copy is faster", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'enumerate' function?", "difficulty": "medium", "options": [
            {"text": "To count elements", "is_correct": False},
            {"text": "To get index and value during iteration", "is_correct": True},
            {"text": "To sort elements", "is_correct": False},
            {"text": "To filter elements", "is_correct": False}
        ]},
        {"question": "What is the output of bool(0)?", "difficulty": "easy", "options": [
            {"text": "True", "is_correct": False},
            {"text": "False", "is_correct": True},
            {"text": "Error", "is_correct": False},
            {"text": "None", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'zip' function?", "difficulty": "medium", "options": [
            {"text": "To compress data", "is_correct": False},
            {"text": "To combine multiple iterables", "is_correct": True},
            {"text": "To sort data", "is_correct": False},
            {"text": "To filter data", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'any' function?", "difficulty": "medium", "options": [
            {"text": "Returns True if any element is True", "is_correct": True},
            {"text": "Returns True if all elements are True", "is_correct": False},
            {"text": "Returns False always", "is_correct": False},
            {"text": "Returns True always", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'all' function?", "difficulty": "medium", "options": [
            {"text": "Returns True if any element is True", "is_correct": False},
            {"text": "Returns True if all elements are True", "is_correct": True},
            {"text": "Returns False always", "is_correct": False},
            {"text": "Returns True always", "is_correct": False}
        ]},
    ],
    "JavaScript": [
        {"question": "What is the result of typeof null in JavaScript?", "difficulty": "medium", "options": [
            {"text": "null", "is_correct": False},
            {"text": "undefined", "is_correct": False},
            {"text": "object", "is_correct": True},
            {"text": "boolean", "is_correct": False}
        ]},
        {"question": "What is the purpose of the 'async/await' in JavaScript?", "difficulty": "medium", "options": [
            {"text": "To create synchronous code", "is_correct": False},
            {"text": "To handle asynchronous operations more easily", "is_correct": True},
            {"text": "To define classes", "is_correct": False},
            {"text": "To create loops", "is_correct": False}
        ]},
        {"question": "What is a closure in JavaScript?", "difficulty": "hard", "options": [
            {"text": "A way to close the browser", "is_correct": False},
            {"text": "A function that has access to variables from its outer scope", "is_correct": True},
            {"text": "A type of loop", "is_correct": False},
            {"text": "A method to end execution", "is_correct": False}
        ]},
        {"question": "What is the difference between 'let' and 'var'?", "difficulty": "easy", "options": [
            {"text": "They are the same", "is_correct": False},
            {"text": "'let' is block-scoped, 'var' is function-scoped", "is_correct": True},
            {"text": "'var' is block-scoped, 'let' is function-scoped", "is_correct": False},
            {"text": "'let' is for numbers only", "is_correct": False}
        ]},
        {"question": "What does '===' operator do in JavaScript?", "difficulty": "easy", "options": [
            {"text": "Assigns a value", "is_correct": False},
            {"text": "Compares value only", "is_correct": False},
            {"text": "Compares value and type", "is_correct": True},
            {"text": "Creates a function", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'map()' in JavaScript?", "difficulty": "medium", "options": [
            {"text": "To create a new array with transformed elements", "is_correct": True},
            {"text": "To filter array elements", "is_correct": False},
            {"text": "To sort array elements", "is_correct": False},
            {"text": "To find an element", "is_correct": False}
        ]},
        {"question": "What is event bubbling in JavaScript?", "difficulty": "hard", "options": [
            {"text": "Events go from parent to child", "is_correct": False},
            {"text": "Events go from child to parent", "is_correct": True},
            {"text": "Events don't propagate", "is_correct": False},
            {"text": "Events only happen once", "is_correct": False}
        ]},
        {"question": "What is 'this' keyword in JavaScript?", "difficulty": "medium", "options": [
            {"text": "Refers to the current function", "is_correct": False},
            {"text": "Refers to the current object", "is_correct": True},
            {"text": "Creates a new variable", "is_correct": False},
            {"text": "Defines a class", "is_correct": False}
        ]},
        {"question": "What is the purpose of Promise in JavaScript?", "difficulty": "medium", "options": [
            {"text": "To create synchronous code", "is_correct": False},
            {"text": "To handle asynchronous operations", "is_correct": True},
            {"text": "To define variables", "is_correct": False},
            {"text": "To create loops", "is_correct": False}
        ]},
        {"question": "What is destructuring in JavaScript?", "difficulty": "medium", "options": [
            {"text": "A way to break code", "is_correct": False},
            {"text": "A way to extract values from arrays or objects", "is_correct": True},
            {"text": "A type of loop", "is_correct": False},
            {"text": "A debugging technique", "is_correct": False}
        ]},
        {"question": "What is the output of Boolean('')?", "difficulty": "easy", "options": [
            {"text": "true", "is_correct": False},
            {"text": "false", "is_correct": True},
            {"text": "undefined", "is_correct": False},
            {"text": "null", "is_correct": False}
        ]},
        {"question": "Which method is used to add an element to the end of an array?", "difficulty": "easy", "options": [
            {"text": "push()", "is_correct": True},
            {"text": "pop()", "is_correct": False},
            {"text": "shift()", "is_correct": False},
            {"text": "unshift()", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'filter()' method?", "difficulty": "medium", "options": [
            {"text": "To transform array elements", "is_correct": False},
            {"text": "To create a new array with elements that pass a test", "is_correct": True},
            {"text": "To sort array elements", "is_correct": False},
            {"text": "To find a single element", "is_correct": False}
        ]},
        {"question": "What is event capturing in JavaScript?", "difficulty": "hard", "options": [
            {"text": "Events go from parent to child", "is_correct": True},
            {"text": "Events go from child to parent", "is_correct": False},
            {"text": "Events don't propagate", "is_correct": False},
            {"text": "Events only happen once", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'reduce()' method?", "difficulty": "medium", "options": [
            {"text": "To reduce array size", "is_correct": False},
            {"text": "To reduce array to a single value", "is_correct": True},
            {"text": "To filter elements", "is_correct": False},
            {"text": "To sort elements", "is_correct": False}
        ]},
        {"question": "What is the output of 1 + '2' in JavaScript?", "difficulty": "easy", "options": [
            {"text": "3", "is_correct": False},
            {"text": "12", "is_correct": True},
            {"text": "Error", "is_correct": False},
            {"text": "NaN", "is_correct": False}
        ]},
        {"question": "What is a arrow function in JavaScript?", "difficulty": "easy", "options": [
            {"text": "A function that points to another function", "is_correct": False},
            {"text": "A concise way to write functions", "is_correct": True},
            {"text": "A recursive function", "is_correct": False},
            {"text": "A built-in function", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'spread' operator (...)?", "difficulty": "medium", "options": [
            {"text": "To spread elements of an iterable", "is_correct": True},
            {"text": "To create a new array", "is_correct": False},
            {"text": "To define rest parameters", "is_correct": False},
            {"text": "To handle errors", "is_correct": False}
        ]},
        {"question": "What is the difference between null and undefined?", "difficulty": "medium", "options": [
            {"text": "They are the same", "is_correct": False},
            {"text": "null is intentional absence, undefined is not assigned", "is_correct": True},
            {"text": "undefined is intentional, null is not", "is_correct": False},
            {"text": "null is a type, undefined is not", "is_correct": False}
        ]},
        {"question": "What is a callback function?", "difficulty": "medium", "options": [
            {"text": "A function that calls another function", "is_correct": False},
            {"text": "A function passed as an argument to another function", "is_correct": True},
            {"text": "A built-in function", "is_correct": False},
            {"text": "A recursive function", "is_correct": False}
        ]},
        {"question": "What is the output of typeof undefined?", "difficulty": "easy", "options": [
            {"text": "null", "is_correct": False},
            {"text": "undefined", "is_correct": True},
            {"text": "object", "is_correct": False},
            {"text": "void", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'event.preventDefault()'?", "difficulty": "medium", "options": [
            {"text": "To stop event propagation", "is_correct": False},
            {"text": "To prevent default browser behavior", "is_correct": True},
            {"text": "To remove event listener", "is_correct": False},
            {"text": "To trigger event", "is_correct": False}
        ]},
        {"question": "What is hoisting in JavaScript?", "difficulty": "medium", "options": [
            {"text": "Moving declarations to the top of scope", "is_correct": True},
            {"text": "Moving code to the bottom", "is_correct": False},
            {"text": "Removing unused variables", "is_correct": False},
            {"text": "Loading scripts", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'fetch' API?", "difficulty": "medium", "options": [
            {"text": "To create animations", "is_correct": False},
            {"text": "To make HTTP requests", "is_correct": True},
            {"text": "To store data", "is_correct": False},
            {"text": "To manipulate DOM", "is_correct": False}
        ]},
        {"question": "What is a template literal?", "difficulty": "easy", "options": [
            {"text": "A type of variable", "is_correct": False},
            {"text": "String allowing embedded expressions using backticks", "is_correct": True},
            {"text": "A type of function", "is_correct": False},
            {"text": "A type of array", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'localStorage'?", "difficulty": "easy", "options": [
            {"text": "To store data with expiration", "is_correct": False},
            {"text": "To store data locally with no expiration", "is_correct": True},
            {"text": "To store data on server", "is_correct": False},
            {"text": "To cache web pages", "is_correct": False}
        ]},
        {"question": "What is the output of [1,2,3].length?", "difficulty": "easy", "options": [
            {"text": "2", "is_correct": False},
            {"text": "3", "is_correct": True},
            {"text": "4", "is_correct": False},
            {"text": "1", "is_correct": False}
        ]},
        {"question": "What is a IIFE in JavaScript?", "difficulty": "hard", "options": [
            {"text": "A built-in function", "is_correct": False},
            {"text": "Immediately Invoked Function Expression", "is_correct": True},
            {"text": "A type of loop", "is_correct": False},
            {"text": "A debugging function", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'JSON.stringify()'?", "difficulty": "easy", "options": [
            {"text": "To convert string to JSON", "is_correct": False},
            {"text": "To convert object to JSON string", "is_correct": True},
            {"text": "To parse JSON", "is_correct": False},
            {"text": "To validate JSON", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'JSON.parse()'?", "difficulty": "easy", "options": [
            {"text": "To convert object to string", "is_correct": False},
            {"text": "To convert JSON string to object", "is_correct": True},
            {"text": "To create JSON", "is_correct": False},
            {"text": "To validate JSON", "is_correct": False}
        ]},
        {"question": "What is the output of 'hello'.charAt(0)?", "difficulty": "easy", "options": [
            {"text": "h", "is_correct": True},
            {"text": "e", "is_correct": False},
            {"text": "hello", "is_correct": False},
            {"text": "Error", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'addEventListener'?", "difficulty": "easy", "options": [
            {"text": "To remove event listeners", "is_correct": False},
            {"text": "To attach event handlers to elements", "is_correct": True},
            {"text": "To trigger events", "is_correct": False},
            {"text": "To stop events", "is_correct": False}
        ]},
        {"question": "What is the difference between '==' and '!='?", "difficulty": "easy", "options": [
            {"text": "They compare both value and type", "is_correct": False},
            {"text": "They compare values only", "is_correct": True},
            {"text": "They compare references", "is_correct": False},
            {"text": "There is no difference", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'class' keyword in ES6?", "difficulty": "easy", "options": [
            {"text": "To define a function", "is_correct": False},
            {"text": "To define a class blueprint", "is_correct": True},
            {"text": "To create an object", "is_correct": False},
            {"text": "To define a variable", "is_correct": False}
        ]},
        {"question": "What is the output of Array.isArray([])?", "difficulty": "easy", "options": [
            {"text": "false", "is_correct": False},
            {"text": "true", "is_correct": True},
            {"text": "undefined", "is_correct": False},
            {"text": "null", "is_correct": False}
        ]},
        {"question": "What is a promise chain?", "difficulty": "medium", "options": [
            {"text": "Multiple promises executed in parallel", "is_correct": False},
            {"text": "Sequential execution of promises using .then()", "is_correct": True},
            {"text": "A single promise", "is_correct": False},
            {"text": "A rejected promise", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'rest' parameter (...args)?", "difficulty": "medium", "options": [
            {"text": "To spread array elements", "is_correct": False},
            {"text": "To collect multiple arguments into an array", "is_correct": True},
            {"text": "To define default parameters", "is_correct": False},
            {"text": "To handle errors", "is_correct": False}
        ]},
        {"question": "What is the output of typeof NaN?", "difficulty": "easy", "options": [
            {"text": "number", "is_correct": True},
            {"text": "NaN", "is_correct": False},
            {"text": "undefined", "is_correct": False},
            {"text": "object", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'bind()' method?", "difficulty": "hard", "options": [
            {"text": "To create a new function with 'this' bound", "is_correct": True},
            {"text": "To bind two objects together", "is_correct": False},
            {"text": "To create an event listener", "is_correct": False},
            {"text": "To merge objects", "is_correct": False}
        ]},
        {"question": "What is the output of 'hello'.includes('ell')?", "difficulty": "easy", "options": [
            {"text": "false", "is_correct": False},
            {"text": "true", "is_correct": True},
            {"text": "Error", "is_correct": False},
            {"text": "undefined", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'default' parameter?", "difficulty": "easy", "options": [
            {"text": "To define a default value for parameters", "is_correct": True},
            {"text": "To set parameter as required", "is_correct": False},
            {"text": "To make parameter optional", "is_correct": False},
            {"text": "To define parameter type", "is_correct": False}
        ]},
        {"question": "What is the output of [1,2,3].find(x => x > 1)?", "difficulty": "medium", "options": [
            {"text": "1", "is_correct": False},
            {"text": "2", "is_correct": True},
            {"text": "3", "is_correct": False},
            {"text": "undefined", "is_correct": False}
        ]},
        {"question": "What is a Symbol in JavaScript?", "difficulty": "hard", "options": [
            {"text": "A type of string", "is_correct": False},
            {"text": "A primitive data type for unique identifiers", "is_correct": True},
            {"text": "A type of object", "is_correct": False},
            {"text": "A type of number", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'Object.freeze()'?", "difficulty": "hard", "options": [
            {"text": "To create a frozen object", "is_correct": False},
            {"text": "To make an object immutable", "is_correct": True},
            {"text": "To delete object properties", "is_correct": False},
            {"text": "To clone an object", "is_correct": False}
        ]},
        {"question": "What is the output of Array.from('hello')?", "difficulty": "medium", "options": [
            {"text": "['hello']", "is_correct": False},
            {"text": "['h','e','l','l','o']", "is_correct": True},
            {"text": "Error", "is_correct": False},
            {"text": "undefined", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'WeakMap'?", "difficulty": "hard", "options": [
            {"text": "A map with weak references to keys", "is_correct": True},
            {"text": "A map that accepts only strings", "is_correct": False},
            {"text": "A map with default values", "is_correct": False},
            {"text": "A synchronized map", "is_correct": False}
        ]},
        {"question": "What is the output of 'hello'.split('')?", "difficulty": "easy", "options": [
            {"text": "['hello']", "is_correct": False},
            {"text": "['h','e','l','l','o']", "is_correct": True},
            {"text": "'hello'", "is_correct": False},
            {"text": "Error", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'setTimeout'?", "difficulty": "easy", "options": [
            {"text": "To execute code repeatedly", "is_correct": False},
            {"text": "To execute code after a delay", "is_correct": True},
            {"text": "To stop execution", "is_correct": False},
            {"text": "To create intervals", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'setInterval'?", "difficulty": "easy", "options": [
            {"text": "To execute code repeatedly at fixed intervals", "is_correct": True},
            {"text": "To execute code once", "is_correct": False},
            {"text": "To stop execution", "is_correct": False},
            {"text": "To delay execution", "is_correct": False}
        ]},
        {"question": "What is the output of Math.max(1,2,3)?", "difficulty": "easy", "options": [
            {"text": "1", "is_correct": False},
            {"text": "2", "is_correct": False},
            {"text": "3", "is_correct": True},
            {"text": "NaN", "is_correct": False}
        ]},
        {"question": "What is the purpose of 'console.log'?", "difficulty": "easy", "options": [
            {"text": "To create logs", "is_correct": False},
            {"text": "To output messages to the console", "is_correct": True},
            {"text": "To write to files", "is_correct": False},
            {"text": "To debug errors", "is_correct": False}
        ]},
    ],
    "Database": [
        {"question": "What does SQL stand for?", "difficulty": "easy", "options": [
            {"text": "Structured Query Language", "is_correct": True},
            {"text": "Simple Query Language", "is_correct": False},
            {"text": "Standard Query Language", "is_correct": False},
            {"text": "System Query Language", "is_correct": False}
        ]},
        {"question": "Which command is used to retrieve data from a database?", "difficulty": "easy", "options": [
            {"text": "INSERT", "is_correct": False},
            {"text": "UPDATE", "is_correct": False},
            {"text": "SELECT", "is_correct": True},
            {"text": "DELETE", "is_correct": False}
        ]},
        {"question": "What is a primary key?", "difficulty": "easy", "options": [
            {"text": "The first column in a table", "is_correct": False},
            {"text": "A unique identifier for each record", "is_correct": True},
            {"text": "A foreign key", "is_correct": False},
            {"text": "An index", "is_correct": False}
        ]},
        {"question": "What is the difference between INNER JOIN and LEFT JOIN?", "difficulty": "medium", "options": [
            {"text": "They are the same", "is_correct": False},
            {"text": "INNER JOIN returns matching rows, LEFT JOIN returns all rows from left table", "is_correct": True},
            {"text": "LEFT JOIN returns only matching rows", "is_correct": False},
            {"text": "INNER JOIN is faster", "is_correct": False}
        ]},
        {"question": "What is normalization in databases?", "difficulty": "medium", "options": [
            {"text": "Converting data to numbers", "is_correct": False},
            {"text": "Organizing data to reduce redundancy", "is_correct": True},
            {"text": "Creating backups", "is_correct": False},
            {"text": "Encrypting data", "is_correct": False}
        ]},
        {"question": "What is a foreign key?", "difficulty": "easy", "options": [
            {"text": "A key to another database", "is_correct": False},
            {"text": "A field that links to primary key in another table", "is_correct": True},
            {"text": "The main key in a table", "is_correct": False},
            {"text": "A duplicate key", "is_correct": False}
        ]},
        {"question": "What is indexing in databases?", "difficulty": "medium", "options": [
            {"text": "A way to organize tables", "is_correct": False},
            {"text": "A data structure to improve query speed", "is_correct": True},
            {"text": "A backup method", "is_correct": False},
            {"text": "A security feature", "is_correct": False}
        ]},
        {"question": "What does ACID stand for in databases?", "difficulty": "hard", "options": [
            {"text": "Automatic Computer Integrated Database", "is_correct": False},
            {"text": "Atomicity, Consistency, Isolation, Durability", "is_correct": True},
            {"text": "Advanced Computer Integrated Design", "is_correct": False},
            {"text": "Array of Combined Indexed Data", "is_correct": False}
        ]},
        {"question": "What is a subquery?", "difficulty": "medium", "options": [
            {"text": "A query within another query", "is_correct": True},
            {"text": "A query that deletes data", "is_correct": False},
            {"text": "A query that updates data", "is_correct": False},
            {"text": "A query that inserts data", "is_correct": False}
        ]},
        {"question": "What is NoSQL database?", "difficulty": "medium", "options": [
            {"text": "A database that doesn't use SQL", "is_correct": False},
            {"text": "A non-relational database", "is_correct": True},
            {"text": "A new version of SQL", "is_correct": False},
            {"text": "A security protocol", "is_correct": False}
        ]},
        {"question": "Which SQL command is used to add new data?", "difficulty": "easy", "options": [
            {"text": "SELECT", "is_correct": False},
            {"text": "INSERT", "is_correct": True},
            {"text": "UPDATE", "is_correct": False},
            {"text": "DELETE", "is_correct": False}
        ]},
        {"question": "What is a database index?", "difficulty": "easy", "options": [
            {"text": "A way to store data", "is_correct": False},
            {"text": "A data structure that speeds up data retrieval", "is_correct": True},
            {"text": "A type of table", "is_correct": False},
            {"text": "A backup file", "is_correct": False}
        ]},
        {"question": "What is a composite key?", "difficulty": "medium", "options": [
            {"text": "A key made of multiple columns", "is_correct": True},
            {"text": "A key that combines two tables", "is_correct": False},
            {"text": "A primary and foreign key together", "is_correct": False},
            {"text": "A unique key", "is_correct": False}
        ]},
        {"question": "What is a view in databases?", "difficulty": "medium", "options": [
            {"text": "A physical table", "is_correct": False},
            {"text": "A virtual table based on a query", "is_correct": True},
            {"text": "A backup of a table", "is_correct": False},
            {"text": "A type of index", "is_correct": False}
        ]},
        {"question": "What is the purpose of HAVING clause?", "difficulty": "medium", "options": [
            {"text": "To filter rows before grouping", "is_correct": False},
            {"text": "To filter groups after GROUP BY", "is_correct": True},
            {"text": "To sort results", "is_correct": False},
            {"text": "To join tables", "is_correct": False}
        ]},
        {"question": "What is a stored procedure?", "difficulty": "medium", "options": [
            {"text": "A type of trigger", "is_correct": False},
            {"text": "A precompiled set of SQL statements", "is_correct": True},
            {"text": "A type of view", "is_correct": False},
            {"text": "A backup procedure", "is_correct": False}
        ]},
        {"question": "What is database denormalization?", "difficulty": "hard", "options": [
            {"text": "Adding redundancy to improve performance", "is_correct": True},
            {"text": "Removing redundancy", "is_correct": False},
            {"text": "Encrypting data", "is_correct": False},
            {"text": "Normalizing data", "is_correct": False}
        ]},
        {"question": "What is a trigger in databases?", "difficulty": "hard", "options": [
            {"text": "A type of index", "is_correct": False},
            {"text": "A procedure that runs automatically on certain events", "is_correct": True},
            {"text": "A type of constraint", "is_correct": False},
            {"text": "A backup mechanism", "is_correct": False}
        ]},
        {"question": "What is the difference between UNION and UNION ALL?", "difficulty": "medium", "options": [
            {"text": "They are the same", "is_correct": False},
            {"text": "UNION removes duplicates, UNION ALL keeps all rows", "is_correct": True},
            {"text": "UNION ALL removes duplicates", "is_correct": False},
            {"text": "UNION is faster", "is_correct": False}
        ]},
        {"question": "What is a cursor in databases?", "difficulty": "hard", "options": [
            {"text": "A pointer to a result set", "is_correct": True},
            {"text": "A type of index", "is_correct": False},
            {"text": "A type of constraint", "is_correct": False},
            {"text": "A type of trigger", "is_correct": False}
        ]},
        {"question": "What is the purpose of ORDER BY clause?", "difficulty": "easy", "options": [
            {"text": "To filter results", "is_correct": False},
            {"text": "To sort results", "is_correct": True},
            {"text": "To group results", "is_correct": False},
            {"text": "To join tables", "is_correct": False}
        ]},
        {"question": "What is a unique constraint?", "difficulty": "easy", "options": [
            {"text": "Ensures all values in a column are different", "is_correct": True},
            {"text": "Ensures primary key", "is_correct": False},
            {"text": "Ensures foreign key", "is_correct": False},
            {"text": "Ensures NOT NULL", "is_correct": False}
        ]},
        {"question": "What is the purpose of GROUP BY clause?", "difficulty": "medium", "options": [
            {"text": "To filter rows", "is_correct": False},
            {"text": "To group rows with same values", "is_correct": True},
            {"text": "To sort results", "is_correct": False},
            {"text": "To join tables", "is_correct": False}
        ]},
        {"question": "What is a transaction in databases?", "difficulty": "medium", "options": [
            {"text": "A single SQL statement", "is_correct": False},
            {"text": "A sequence of operations treated as a single unit", "is_correct": True},
            {"text": "A type of lock", "is_correct": False},
            {"text": "A type of index", "is_correct": False}
        ]},
        {"question": "What is the purpose of COMMIT?", "difficulty": "easy", "options": [
            {"text": "To undo changes", "is_correct": False},
            {"text": "To save changes permanently", "is_correct": True},
            {"text": "To start a transaction", "is_correct": False},
            {"text": "To create a checkpoint", "is_correct": False}
        ]},
        {"question": "What is a self-join?", "difficulty": "medium", "options": [
            {"text": "A table joining with itself", "is_correct": True},
            {"text": "A join with no conditions", "is_correct": False},
            {"text": "A join between two databases", "is_correct": False},
            {"text": "A recursive join", "is_correct": False}
        ]},
        {"question": "What is the purpose of ROLLBACK?", "difficulty": "easy", "options": [
            {"text": "To save changes", "is_correct": False},
            {"text": "To undo changes in a transaction", "is_correct": True},
            {"text": "To delete a table", "is_correct": False},
            {"text": "To create a backup", "is_correct": False}
        ]},
        {"question": "What is a candidate key?", "difficulty": "medium", "options": [
            {"text": "A key that can be a primary key", "is_correct": True},
            {"text": "A foreign key candidate", "is_correct": False},
            {"text": "A secondary key", "is_correct": False},
            {"text": "A backup key", "is_correct": False}
        ]},
        {"question": "What is the purpose of WHERE clause?", "difficulty": "easy", "options": [
            {"text": "To sort results", "is_correct": False},
            {"text": "To filter rows based on conditions", "is_correct": True},
            {"text": "To group results", "is_correct": False},
            {"text": "To join tables", "is_correct": False}
        ]},
        {"question": "What is a natural join?", "difficulty": "medium", "options": [
            {"text": "A join with explicit conditions", "is_correct": False},
            {"text": "A join on columns with same name", "is_correct": True},
            {"text": "A join on all columns", "is_correct": False},
            {"text": "A self-join", "is_correct": False}
        ]},
        {"question": "What is a database schema?", "difficulty": "easy", "options": [
            {"text": "The actual data", "is_correct": False},
            {"text": "The structure of the database", "is_correct": True},
            {"text": "A type of table", "is_correct": False},
            {"text": "A backup", "is_correct": False}
        ]},
        {"question": "What is the purpose of ALTER TABLE?", "difficulty": "easy", "options": [
            {"text": "To delete a table", "is_correct": False},
            {"text": "To modify table structure", "is_correct": True},
            {"text": "To create a table", "is_correct": False},
            {"text": "To backup a table", "is_correct": False}
        ]},
        {"question": "What is data warehouse?", "difficulty": "medium", "options": [
            {"text": "A small database", "is_correct": False},
            {"text": "A large repository for analytical queries", "is_correct": True},
            {"text": "A backup system", "is_correct": False},
            {"text": "A type of index", "is_correct": False}
        ]},
        {"question": "What is the purpose of DISTINCT keyword?", "difficulty": "easy", "options": [
            {"text": "To sort results", "is_correct": False},
            {"text": "To remove duplicate rows", "is_correct": True},
            {"text": "To filter results", "is_correct": False},
            {"text": "To join tables", "is_correct": False}
        ]},
        {"question": "What is a fact table in data warehousing?", "difficulty": "hard", "options": [
            {"text": "A table with dimensions", "is_correct": False},
            {"text": "A table containing measurable facts", "is_correct": True},
            {"text": "A lookup table", "is_correct": False},
            {"text": "A staging table", "is_correct": False}
        ]},
        {"question": "What is the purpose of LIMIT in SQL?", "difficulty": "easy", "options": [
            {"text": "To filter results", "is_correct": False},
            {"text": "To restrict number of rows returned", "is_correct": True},
            {"text": "To sort results", "is_correct": False},
            {"text": "To join tables", "is_correct": False}
        ]},
        {"question": "What is a dimension table?", "difficulty": "hard", "options": [
            {"text": "A table with numeric data", "is_correct": False},
            {"text": "A table containing descriptive attributes", "is_correct": True},
            {"text": "A fact table", "is_correct": False},
            {"text": "A staging table", "is_correct": False}
        ]},
        {"question": "What is the purpose of COUNT() function?", "difficulty": "easy", "options": [
            {"text": "To add values", "is_correct": False},
            {"text": "To count rows", "is_correct": True},
            {"text": "To find maximum", "is_correct": False},
            {"text": "To calculate average", "is_correct": False}
        ]},
        {"question": "What is sharding in databases?", "difficulty": "hard", "options": [
            {"text": "Deleting database records", "is_correct": False},
            {"text": "Horizontal partitioning of data across databases", "is_correct": True},
            {"text": "Encrypting database", "is_correct": False},
            {"text": "Backing up database", "is_correct": False}
        ]},
        {"question": "What is the purpose of SUM() function?", "difficulty": "easy", "options": [
            {"text": "To count rows", "is_correct": False},
            {"text": "To add all values in a column", "is_correct": True},
            {"text": "To find average", "is_correct": False},
            {"text": "To find maximum", "is_correct": False}
        ]},
        {"question": "What is eventual consistency?", "difficulty": "hard", "options": [
            {"text": "Data is always consistent", "is_correct": False},
            {"text": "Data will become consistent over time", "is_correct": True},
            {"text": "Data is never consistent", "is_correct": False},
            {"text": "Data is always inconsistent", "is_correct": False}
        ]},
        {"question": "What is the purpose of AVG() function?", "difficulty": "easy", "options": [
            {"text": "To count rows", "is_correct": False},
            {"text": "To calculate the average value", "is_correct": True},
            {"text": "To add values", "is_correct": False},
            {"text": "To find minimum", "is_correct": False}
        ]},
        {"question": "What is database replication?", "difficulty": "medium", "options": [
            {"text": "Copying data to multiple locations", "is_correct": True},
            {"text": "Deleting data", "is_correct": False},
            {"text": "Archiving data", "is_correct": False},
            {"text": "Encrypting data", "is_correct": False}
        ]},
        {"question": "What is the purpose of MAX() function?", "difficulty": "easy", "options": [
            {"text": "To find the minimum value", "is_correct": False},
            {"text": "To find the maximum value", "is_correct": True},
            {"text": "To calculate average", "is_correct": False},
            {"text": "To add values", "is_correct": False}
        ]},
        {"question": "What is the purpose of MIN() function?", "difficulty": "easy", "options": [
            {"text": "To find the minimum value", "is_correct": True},
            {"text": "To find the maximum value", "is_correct": False},
            {"text": "To calculate average", "is_correct": False},
            {"text": "To add values", "is_correct": False}
        ]},
        {"question": "What is a deadlock in databases?", "difficulty": "hard", "options": [
            {"text": "A type of index", "is_correct": False},
            {"text": "When two transactions wait for each other indefinitely", "is_correct": True},
            {"text": "A backup failure", "is_correct": False},
            {"text": "A query timeout", "is_correct": False}
        ]},
        {"question": "What is the purpose of TRUNCATE?", "difficulty": "medium", "options": [
            {"text": "To delete all rows from a table quickly", "is_correct": True},
            {"text": "To delete specific rows", "is_correct": False},
            {"text": "To delete the table structure", "is_correct": False},
            {"text": "To create a backup", "is_correct": False}
        ]},
        {"question": "What is a clustered index?", "difficulty": "hard", "options": [
            {"text": "An index that determines physical order of data", "is_correct": True},
            {"text": "An index on clustered columns", "is_correct": False},
            {"text": "A type of primary key", "is_correct": False},
            {"text": "A foreign key index", "is_correct": False}
        ]},
        {"question": "What is the difference between DROP and DELETE?", "difficulty": "medium", "options": [
            {"text": "DROP removes data, DELETE removes structure", "is_correct": False},
            {"text": "DROP removes structure, DELETE removes data", "is_correct": True},
            {"text": "They are the same", "is_correct": False},
            {"text": "DROP is faster than DELETE", "is_correct": False}
        ]},
        {"question": "What is a non-clustered index?", "difficulty": "hard", "options": [
            {"text": "An index that doesn't affect physical order", "is_correct": True},
            {"text": "An index on non-key columns", "is_correct": False},
            {"text": "A secondary index", "is_correct": False},
            {"text": "A primary key index", "is_correct": False}
        ]},
        {"question": "What is the purpose of CHECK constraint?", "difficulty": "medium", "options": [
            {"text": "To check for duplicates", "is_correct": False},
            {"text": "To validate data before insertion", "is_correct": True},
            {"text": "To create indexes", "is_correct": False},
            {"text": "To enforce foreign keys", "is_correct": False}
        ]},
    ],
    "Machine Learning": [
        {"question": "What is supervised learning?", "difficulty": "easy", "options": [
            {"text": "Learning with labeled data", "is_correct": True},
            {"text": "Learning without any data", "is_correct": False},
            {"text": "Learning with unlabeled data", "is_correct": False},
            {"text": "Learning by trial and error", "is_correct": False}
        ]},
        {"question": "What is overfitting in machine learning?", "difficulty": "medium", "options": [
            {"text": "When model is too simple", "is_correct": False},
            {"text": "When model learns noise in training data", "is_correct": True},
            {"text": "When model is too fast", "is_correct": False},
            {"text": "When model has no data", "is_correct": False}
        ]},
        {"question": "What is the purpose of the activation function in neural networks?", "difficulty": "hard", "options": [
            {"text": "To speed up training", "is_correct": False},
            {"text": "To introduce non-linearity", "is_correct": True},
            {"text": "To reduce data size", "is_correct": False},
            {"text": "To store data", "is_correct": False}
        ]},
        {"question": "What is gradient descent?", "difficulty": "medium", "options": [
            {"text": "A type of gradient", "is_correct": False},
            {"text": "An optimization algorithm to minimize loss", "is_correct": True},
            {"text": "A type of neural network", "is_correct": False},
            {"text": "A data preprocessing technique", "is_correct": False}
        ]},
        {"question": "What is cross-validation?", "difficulty": "medium", "options": [
            {"text": "A way to validate cross-border data", "is_correct": False},
            {"text": "A technique to evaluate model performance", "is_correct": True},
            {"text": "A type of neural network", "is_correct": False},
            {"text": "A data cleaning technique", "is_correct": False}
        ]},
        {"question": "What is the difference between classification and regression?", "difficulty": "easy", "options": [
            {"text": "They are the same", "is_correct": False},
            {"text": "Classification predicts categories, regression predicts continuous values", "is_correct": True},
            {"text": "Regression predicts categories, classification predicts continuous values", "is_correct": False},
            {"text": "Neither predicts anything", "is_correct": False}
        ]},
        {"question": "What is a confusion matrix?", "difficulty": "medium", "options": [
            {"text": "A matrix that confuses the model", "is_correct": False},
            {"text": "A table showing correct and incorrect predictions", "is_correct": True},
            {"text": "A type of neural network", "is_correct": False},
            {"text": "A data structure", "is_correct": False}
        ]},
        {"question": "What is feature scaling?", "difficulty": "medium", "options": [
            {"text": "Making features larger", "is_correct": False},
            {"text": "Normalizing feature values to similar scales", "is_correct": True},
            {"text": "Adding new features", "is_correct": False},
            {"text": "Removing features", "is_correct": False}
        ]},
        {"question": "What is random forest?", "difficulty": "medium", "options": [
            {"text": "A type of decision tree", "is_correct": False},
            {"text": "An ensemble of decision trees", "is_correct": True},
            {"text": "A type of neural network", "is_correct": False},
            {"text": "A clustering algorithm", "is_correct": False}
        ]},
        {"question": "What is the bias-variance tradeoff?", "difficulty": "hard", "options": [
            {"text": "Balancing between underfitting and overfitting", "is_correct": True},
            {"text": "Choosing between two models", "is_correct": False},
            {"text": "A type of error", "is_correct": False},
            {"text": "A validation technique", "is_correct": False}
        ]},
        {"question": "What is unsupervised learning?", "difficulty": "easy", "options": [
            {"text": "Learning with labeled data", "is_correct": False},
            {"text": "Learning with unlabeled data", "is_correct": True},
            {"text": "Learning with teacher", "is_correct": False},
            {"text": "Learning by trial and error", "is_correct": False}
        ]},
        {"question": "What is a neural network?", "difficulty": "easy", "options": [
            {"text": "A type of database", "is_correct": False},
            {"text": "A computational model inspired by brain neurons", "is_correct": True},
            {"text": "A type of algorithm", "is_correct": False},
            {"text": "A data structure", "is_correct": False}
        ]},
        {"question": "What is the purpose of regularization?", "difficulty": "medium", "options": [
            {"text": "To increase model complexity", "is_correct": False},
            {"text": "To prevent overfitting", "is_correct": True},
            {"text": "To speed up training", "is_correct": False},
            {"text": "To reduce data", "is_correct": False}
        ]},
        {"question": "What is K-means clustering?", "difficulty": "medium", "options": [
            {"text": "A classification algorithm", "is_correct": False},
            {"text": "A clustering algorithm that partitions data into K groups", "is_correct": True},
            {"text": "A regression algorithm", "is_correct": False},
            {"text": "A dimensionality reduction technique", "is_correct": False}
        ]},
        {"question": "What is dimensionality reduction?", "difficulty": "medium", "options": [
            {"text": "Reducing the number of features", "is_correct": True},
            {"text": "Reducing the number of samples", "is_correct": False},
            {"text": "Reducing model complexity", "is_correct": False},
            {"text": "Reducing training time", "is_correct": False}
        ]},
        {"question": "What is a decision tree?", "difficulty": "easy", "options": [
            {"text": "A type of neural network", "is_correct": False},
            {"text": "A tree-like model for making decisions", "is_correct": True},
            {"text": "A clustering algorithm", "is_correct": False},
            {"text": "A regression model", "is_correct": False}
        ]},
        {"question": "What is the purpose of a loss function?", "difficulty": "medium", "options": [
            {"text": "To measure model performance", "is_correct": True},
            {"text": "To train the model faster", "is_correct": False},
            {"text": "To reduce features", "is_correct": False},
            {"text": "To visualize results", "is_correct": False}
        ]},
        {"question": "What is transfer learning?", "difficulty": "hard", "options": [
            {"text": "Moving data between databases", "is_correct": False},
            {"text": "Using pre-trained models for new tasks", "is_correct": True},
            {"text": "Transferring data between systems", "is_correct": False},
            {"text": "Moving models to production", "is_correct": False}
        ]},
        {"question": "What is ensemble learning?", "difficulty": "medium", "options": [
            {"text": "Learning from multiple models", "is_correct": True},
            {"text": "Learning from single model", "is_correct": False},
            {"text": "Learning from data", "is_correct": False},
            {"text": "Learning from features", "is_correct": False}
        ]},
        {"question": "What is a support vector machine (SVM)?", "difficulty": "medium", "options": [
            {"text": "A type of clustering algorithm", "is_correct": False},
            {"text": "A supervised learning algorithm for classification and regression", "is_correct": True},
            {"text": "A neural network", "is_correct": False},
            {"text": "A data preprocessing technique", "is_correct": False}
        ]},
        {"question": "What is the purpose of epoch in neural networks?", "difficulty": "easy", "options": [
            {"text": "To measure accuracy", "is_correct": False},
            {"text": "One complete pass through the training dataset", "is_correct": True},
            {"text": "To define network architecture", "is_correct": False},
            {"text": "To prevent overfitting", "is_correct": False}
        ]},
        {"question": "What is logistic regression used for?", "difficulty": "easy", "options": [
            {"text": "Predicting continuous values", "is_correct": False},
            {"text": "Predicting categorical outcomes", "is_correct": True},
            {"text": "Clustering data", "is_correct": False},
            {"text": "Reducing dimensions", "is_correct": False}
        ]},
        {"question": "What is a convolutional neural network (CNN) used for?", "difficulty": "medium", "options": [
            {"text": "Text processing", "is_correct": False},
            {"text": "Image processing and recognition", "is_correct": True},
            {"text": "Time series forecasting", "is_correct": False},
            {"text": "Clustering", "is_correct": False}
        ]},
        {"question": "What is the purpose of dropout in neural networks?", "difficulty": "medium", "options": [
            {"text": "To increase training speed", "is_correct": False},
            {"text": "To prevent overfitting", "is_correct": True},
            {"text": "To initialize weights", "is_correct": False},
            {"text": "To define network layers", "is_correct": False}
        ]},
        {"question": "What is a recurrent neural network (RNN) used for?", "difficulty": "medium", "options": [
            {"text": "Image classification", "is_correct": False},
            {"text": "Sequential data like time series and text", "is_correct": True},
            {"text": "Clustering", "is_correct": False},
            {"text": "Feature extraction", "is_correct": False}
        ]},
        {"question": "What is the purpose of batch normalization?", "difficulty": "hard", "options": [
            {"text": "To normalize input features", "is_correct": False},
            {"text": "To normalize activations in neural networks", "is_correct": True},
            {"text": "To increase batch size", "is_correct": False},
            {"text": "To reduce overfitting", "is_correct": False}
        ]},
        {"question": "What is precision in machine learning?", "difficulty": "medium", "options": [
            {"text": "True positives / (True positives + False positives)", "is_correct": True},
            {"text": "True positives / (True positives + False negatives)", "is_correct": False},
            {"text": "True negatives / (True negatives + False positives)", "is_correct": False},
            {"text": "Total correct predictions / Total predictions", "is_correct": False}
        ]},
        {"question": "What is recall in machine learning?", "difficulty": "medium", "options": [
            {"text": "True positives / (True positives + False positives)", "is_correct": False},
            {"text": "True positives / (True positives + False negatives)", "is_correct": True},
            {"text": "True negatives / (True negatives + False positives)", "is_correct": False},
            {"text": "Total correct predictions / Total predictions", "is_correct": False}
        ]},
        {"question": "What is the F1 score?", "difficulty": "medium", "options": [
            {"text": "Harmonic mean of precision and recall", "is_correct": True},
            {"text": "Arithmetic mean of precision and recall", "is_correct": False},
            {"text": "Geometric mean of precision and recall", "is_correct": False},
            {"text": "Sum of precision and recall", "is_correct": False}
        ]},
        {"question": "What is reinforcement learning?", "difficulty": "medium", "options": [
            {"text": "Learning from labeled data", "is_correct": False},
            {"text": "Learning from unlabeled data", "is_correct": False},
            {"text": "Learning from rewards and punishments", "is_correct": True},
            {"text": "Learning from fixed rules", "is_correct": False}
        ]},
        {"question": "What is the purpose of the learning rate in gradient descent?", "difficulty": "medium", "options": [
            {"text": "To control the step size", "is_correct": True},
            {"text": "To measure accuracy", "is_correct": False},
            {"text": "To define model complexity", "is_correct": False},
            {"text": "To set number of iterations", "is_correct": False}
        ]},
        {"question": "What is underfitting?", "difficulty": "easy", "options": [
            {"text": "When model is too complex", "is_correct": False},
            {"text": "When model is too simple to capture patterns", "is_correct": True},
            {"text": "When model learns noise", "is_correct": False},
            {"text": "When model is too fast", "is_correct": False}
        ]},
        {"question": "What is PCA (Principal Component Analysis)?", "difficulty": "hard", "options": [
            {"text": "A clustering algorithm", "is_correct": False},
            {"text": "A dimensionality reduction technique", "is_correct": True},
            {"text": "A classification algorithm", "is_correct": False},
            {"text": "A regression algorithm", "is_correct": False}
        ]},
        {"question": "What is the purpose of validation set?", "difficulty": "easy", "options": [
            {"text": "To train the model", "is_correct": False},
            {"text": "To tune hyperparameters", "is_correct": True},
            {"text": "To test final model", "is_correct": False},
            {"text": "To collect data", "is_correct": False}
        ]},
        {"question": "What is the purpose of test set?", "difficulty": "easy", "options": [
            {"text": "To train the model", "is_correct": False},
            {"text": "To tune hyperparameters", "is_correct": False},
            {"text": "To evaluate final model performance", "is_correct": True},
            {"text": "To collect data", "is_correct": False}
        ]},
        {"question": "What is the ROC curve?", "difficulty": "hard", "options": [
            {"text": "A plot of precision vs recall", "is_correct": False},
            {"text": "A plot of true positive rate vs false positive rate", "is_correct": True},
            {"text": "A plot of accuracy vs loss", "is_correct": False},
            {"text": "A plot of learning curves", "is_correct": False}
        ]},
        {"question": "What is AUC?", "difficulty": "hard", "options": [
            {"text": "Area Under the Curve", "is_correct": True},
            {"text": "Average Under Curve", "is_correct": False},
            {"text": "Absolute Under Curve", "is_correct": False},
            {"text": "Accuracy Under Curve", "is_correct": False}
        ]},
        {"question": "What is the purpose of softmax function?", "difficulty": "medium", "options": [
            {"text": "To convert logits to probabilities", "is_correct": True},
            {"text": "To activate neurons", "is_correct": False},
            {"text": "To normalize data", "is_correct": False},
            {"text": "To reduce dimensions", "is_correct": False}
        ]},
        {"question": "What is the difference between bagging and boosting?", "difficulty": "hard", "options": [
            {"text": "They are the same", "is_correct": False},
            {"text": "Bagging builds models in parallel, boosting builds sequentially", "is_correct": True},
            {"text": "Boosting builds models in parallel, bagging builds sequentially", "is_correct": False},
            {"text": "Bagging is for regression, boosting for classification", "is_correct": False}
        ]},
        {"question": "What is XGBoost?", "difficulty": "medium", "options": [
            {"text": "A type of neural network", "is_correct": False},
            {"text": "An optimized gradient boosting library", "is_correct": True},
            {"text": "A clustering algorithm", "is_correct": False},
            {"text": "A dimensionality reduction technique", "is_correct": False}
        ]},
        {"question": "What is the purpose of embedding layer?", "difficulty": "hard", "options": [
            {"text": "To convert categorical data to dense vectors", "is_correct": True},
            {"text": "To embed data into database", "is_correct": False},
            {"text": "To create neural networks", "is_correct": False},
            {"text": "To normalize data", "is_correct": False}
        ]},
        {"question": "What is the vanishing gradient problem?", "difficulty": "hard", "options": [
            {"text": "When gradients become too large", "is_correct": False},
            {"text": "When gradients become too small", "is_correct": True},
            {"text": "When gradients disappear", "is_correct": False},
            {"text": "When gradients are constant", "is_correct": False}
        ]},
        {"question": "What is the exploding gradient problem?", "difficulty": "hard", "options": [
            {"text": "When gradients become too large", "is_correct": True},
            {"text": "When gradients become too small", "is_correct": False},
            {"text": "When gradients explode", "is_correct": False},
            {"text": "When gradients are constant", "is_correct": False}
        ]},
        {"question": "What is the purpose of L1 regularization?", "difficulty": "medium", "options": [
            {"text": "To add absolute weights to loss", "is_correct": True},
            {"text": "To add squared weights to loss", "is_correct": False},
            {"text": "To add both absolute and squared weights", "is_correct": False},
            {"text": "To remove regularization", "is_correct": False}
        ]},
        {"question": "What is the purpose of L2 regularization?", "difficulty": "medium", "options": [
            {"text": "To add absolute weights to loss", "is_correct": False},
            {"text": "To add squared weights to loss", "is_correct": True},
            {"text": "To add both absolute and squared weights", "is_correct": False},
            {"text": "To remove regularization", "is_correct": False}
        ]},
        {"question": "What is a generative model?", "difficulty": "hard", "options": [
            {"text": "Models that learn decision boundaries", "is_correct": False},
            {"text": "Models that generate new data samples", "is_correct": True},
            {"text": "Models that classify data", "is_correct": False},
            {"text": "Models that cluster data", "is_correct": False}
        ]},
        {"question": "What is a discriminative model?", "difficulty": "hard", "options": [
            {"text": "Models that generate new data", "is_correct": False},
            {"text": "Models that learn decision boundaries", "is_correct": True},
            {"text": "Models that create features", "is_correct": False},
            {"text": "Models that reduce dimensions", "is_correct": False}
        ]},
        {"question": "What is the purpose of attention mechanism?", "difficulty": "hard", "options": [
            {"text": "To focus on relevant parts of input", "is_correct": True},
            {"text": "To attend to all inputs equally", "is_correct": False},
            {"text": "To ignore all inputs", "is_correct": False},
            {"text": "To randomize inputs", "is_correct": False}
        ]},
        {"question": "What is the transformer architecture used for?", "difficulty": "hard", "options": [
            {"text": "Image classification only", "is_correct": False},
            {"text": "Sequential data processing with attention", "is_correct": True},
            {"text": "Clustering only", "is_correct": False},
            {"text": "Dimensionality reduction", "is_correct": False}
        ]},
    ]
}

# Complete course list from your request
COURSES = [
    # Core Programming & Algorithms
    {"id": 1, "name": "Data Structures Fundamentals", "category": "Programming"},
    {"id": 2, "name": "Algorithms & Optimization", "category": "Programming"},
    {"id": 3, "name": "System Design Masterclass", "category": "Programming"},
    {"id": 4, "name": "Full Stack Web Development", "category": "Web Development"},
    {"id": 5, "name": "Database Design & Optimization", "category": "Database"},
    {"id": 6, "name": "Behavioral Interview Preparation", "category": "Interview"},
    
    # Frontend Development
    {"id": 7, "name": "HTML5 Complete Guide", "category": "Web Development"},
    {"id": 8, "name": "CSS3 Modern Design", "category": "Web Development"},
    {"id": 9, "name": "JavaScript Fundamentals", "category": "JavaScript"},
    {"id": 10, "name": "React.js Masterclass", "category": "JavaScript"},
    {"id": 11, "name": "Vue.js Complete Course", "category": "JavaScript"},
    {"id": 12, "name": "Angular Framework", "category": "JavaScript"},
    {"id": 13, "name": "TypeScript Deep Dive", "category": "JavaScript"},
    {"id": 14, "name": "Next.js & SSR", "category": "JavaScript"},
    {"id": 15, "name": "Tailwind CSS Framework", "category": "Web Development"},
    {"id": 16, "name": "SASS/SCSS Preprocessor", "category": "Web Development"},
    {"id": 17, "name": "Webpack & Build Tools", "category": "Web Development"},
    {"id": 18, "name": "Responsive Web Design", "category": "Web Development"},
    {"id": 19, "name": "Web Accessibility (a11y)", "category": "Web Development"},
    {"id": 20, "name": "PWA Development", "category": "Web Development"},
    {"id": 21, "name": "Frontend Performance", "category": "Web Development"},
    
    # Backend Development
    {"id": 22, "name": "Node.js Backend Development", "category": "JavaScript"},
    {"id": 23, "name": "Python Django Framework", "category": "Python Programming"},
    {"id": 24, "name": "Flask Microframework", "category": "Python Programming"},
    {"id": 25, "name": "FastAPI Modern Python", "category": "Python Programming"},
    {"id": 26, "name": "Java Spring Boot", "category": "Programming"},
    {"id": 27, "name": "Go Programming", "category": "Programming"},
    {"id": 28, "name": "PHP Laravel Framework", "category": "Programming"},
    {"id": 29, "name": "GraphQL API Development", "category": "Programming"},
    {"id": 30, "name": "REST API Design", "category": "Programming"},
    {"id": 31, "name": "Microservices Architecture", "category": "Programming"},
    {"id": 32, "name": "Python for Backend", "category": "Python Programming"},
    {"id": 33, "name": "Ruby on Rails", "category": "Programming"},
    
    # Database
    {"id": 34, "name": "Database Design", "category": "Database"},
    {"id": 35, "name": "Authentication & Security", "category": "Database"},
    {"id": 36, "name": "Caching Strategies", "category": "Database"},
    
    # Data Science & Analytics
    {"id": 37, "name": "Python for Data Science", "category": "Python Programming"},
    {"id": 38, "name": "Data Analysis with Pandas", "category": "Python Programming"},
    {"id": 39, "name": "Data Visualization", "category": "Python Programming"},
    {"id": 40, "name": "Statistics Fundamentals", "category": "Machine Learning"},
    {"id": 41, "name": "SQL for Data Analysis", "category": "Database"},
    {"id": 42, "name": "Excel for Data Analysis", "category": "Programming"},
    {"id": 43, "name": "Data Wrangling Techniques", "category": "Python Programming"},
    {"id": 44, "name": "Exploratory Data Analysis", "category": "Python Programming"},
    {"id": 45, "name": "Big Data Fundamentals", "category": "Database"},
    {"id": 46, "name": "Data Pipeline Building", "category": "Database"},
    {"id": 47, "name": "Business Intelligence", "category": "Database"},
    {"id": 48, "name": "Time Series Analysis", "category": "Machine Learning"},
    
    # Machine Learning & AI
    {"id": 49, "name": "Machine Learning Fundamentals", "category": "Machine Learning"},
    {"id": 50, "name": "Deep Learning with TensorFlow", "category": "Machine Learning"},
    {"id": 51, "name": "PyTorch Deep Learning", "category": "Machine Learning"},
    {"id": 52, "name": "Natural Language Processing", "category": "Machine Learning"},
    {"id": 53, "name": "Computer Vision", "category": "Machine Learning"},
    {"id": 54, "name": "Reinforcement Learning", "category": "Machine Learning"},
    {"id": 55, "name": "AI for Games", "category": "Machine Learning"},
    {"id": 56, "name": "AI Product Development", "category": "Machine Learning"},
    {"id": 57, "name": "ML Model Deployment", "category": "Machine Learning"},
    {"id": 58, "name": "AI Ethics & Bias", "category": "Machine Learning"},
    {"id": 59, "name": "Chatbot Development", "category": "Machine Learning"},
    {"id": 60, "name": "AI in Healthcare", "category": "Machine Learning"},
    
    # Cloud Computing
    {"id": 61, "name": "AWS Solutions Architect", "category": "Programming"},
    {"id": 62, "name": "Azure Cloud Platform", "category": "Programming"},
    {"id": 63, "name": "Google Cloud Platform", "category": "Programming"},
    {"id": 64, "name": "Cloud Computing Basics", "category": "Programming"},
    {"id": 65, "name": "Serverless Architecture", "category": "Programming"},
    {"id": 66, "name": "Cloud Security", "category": "Programming"},
    {"id": 67, "name": "Cloud Migration", "category": "Programming"},
    {"id": 68, "name": "Kubernetes Administration", "category": "Programming"},
    {"id": 69, "name": "Cloud Cost Optimization", "category": "Programming"},
    {"id": 70, "name": "Multi-Cloud Strategy", "category": "Programming"},
    
    # DevOps
    {"id": 71, "name": "Docker Containerization", "category": "Programming"},
    {"id": 72, "name": "Kubernetes Deep Dive", "category": "Programming"},
    {"id": 73, "name": "CI/CD Pipeline Design", "category": "Programming"},
    {"id": 74, "name": "Infrastructure as Code", "category": "Programming"},
    {"id": 75, "name": "Ansible Automation", "category": "Programming"},
    {"id": 76, "name": "DevOps Culture & Practices", "category": "Programming"},
    {"id": 77, "name": "Monitoring & Logging", "category": "Programming"},
    {"id": 78, "name": "Git & Version Control", "category": "Programming"},
    {"id": 79, "name": "Linux System Administration", "category": "Programming"},
    {"id": 80, "name": "Site Reliability Engineering", "category": "Programming"},
    
    # Cybersecurity
    {"id": 81, "name": "Cybersecurity Fundamentals", "category": "Programming"},
    {"id": 82, "name": "Network Security", "category": "Programming"},
    {"id": 83, "name": "Penetration Testing", "category": "Programming"},
    {"id": 84, "name": "Web Application Security", "category": "Programming"},
    {"id": 85, "name": "Security Operations", "category": "Programming"},
    {"id": 86, "name": "Cryptography Basics", "category": "Programming"},
    {"id": 87, "name": "Incident Response", "category": "Programming"},
    {"id": 88, "name": "Identity & Access Management", "category": "Programming"},
    {"id": 89, "name": "Malware Analysis", "category": "Programming"},
    {"id": 90, "name": "Compliance & Regulations", "category": "Programming"},
    
    # HR & Soft Skills
    {"id": 91, "name": "HR Fundamentals", "category": "Interview"},
    {"id": 92, "name": "Recruitment & Selection", "category": "Interview"},
    {"id": 93, "name": "Employee Relations", "category": "Interview"},
    {"id": 94, "name": "Performance Management", "category": "Interview"},
    {"id": 95, "name": "Compensation & Benefits", "category": "Interview"},
    {"id": 96, "name": "HR Analytics", "category": "Interview"},
    {"id": 97, "name": "Behavioral Interview Prep", "category": "Interview"},
    {"id": 98, "name": "Communication Skills", "category": "Interview"},
    {"id": 99, "name": "Leadership Skills", "category": "Interview"},
    {"id": 100, "name": "Teamwork & Collaboration", "category": "Interview"},
    {"id": 101, "name": "Problem Solving", "category": "Interview"},
    {"id": 102, "name": "Time Management", "category": "Interview"},
    {"id": 103, "name": "Negotiation Skills", "category": "Interview"},
    {"id": 104, "name": "Presentation Skills", "category": "Interview"},
    
    # Aptitude & Reasoning
    {"id": 105, "name": "Quantitative Aptitude", "category": "Programming"},
    {"id": 106, "name": "Logical Reasoning", "category": "Programming"},
    {"id": 107, "name": "Verbal Ability", "category": "Interview"},
    {"id": 108, "name": "Data Interpretation", "category": "Database"},
    {"id": 109, "name": "Critical Reasoning", "category": "Programming"},
    {"id": 110, "name": "Mental Ability", "category": "Programming"},
    
    # Management
    {"id": 111, "name": "Project Management", "category": "Programming"},
    {"id": 112, "name": "Agile & Scrum", "category": "Programming"},
    {"id": 113, "name": "Product Management", "category": "Programming"},
    {"id": 114, "name": "Strategic Management", "category": "Programming"},
    {"id": 115, "name": "Risk Management", "category": "Programming"},
    {"id": 116, "name": "Quality Management", "category": "Programming"},
]

# Category to question bank mapping
CATEGORY_MAPPING = {
    "Web Development": "Web Development",
    "JavaScript": "JavaScript",
    "Python Programming": "Python Programming",
    "Database": "Database",
    "Machine Learning": "Machine Learning",
    "Interview": "Behavioral Interview Preparation",
    "Programming": "Data Structures & Algorithms",  # Default for programming courses
}

def get_question_bank_for_course(course_name, category):
    """Get the appropriate question bank for a course based on its category"""
    # Try to find direct match first
    if course_name in QUIZ_QUESTIONS:
        return QUIZ_QUESTIONS[course_name]
    
    # Use category mapping
    if category in CATEGORY_MAPPING:
        bank_name = CATEGORY_MAPPING[category]
        if bank_name in QUIZ_QUESTIONS:
            return QUIZ_QUESTIONS[bank_name]
    
    # Default to Data Structures & Algorithms
    return QUIZ_QUESTIONS["Data Structures & Algorithms"]

def create_quiz(course, quiz_number):
    """Create a quiz for a specific course"""
    quiz = Quiz.objects.create(
        course=course,
        title=f"{course.name} - Quiz {quiz_number}",
        description=f"Comprehensive test covering {course.name} concepts - Quiz {quiz_number} of 20",
        time_limit=45,  # 45 minutes
        pass_score=70
    )
    return quiz

def add_questions_to_quiz(quiz, course_name, category):
    """Add 50 questions to a quiz from the appropriate question bank"""
    questions_data = get_question_bank_for_course(course_name, category)
    
    # Ensure we have exactly 50 questions
    num_questions_needed = 50
    available_questions = len(questions_data)
    
    # If we have fewer than 50 questions, repeat some
    if available_questions < num_questions_needed:
        # Repeat questions to reach 50
        selected_questions = []
        while len(selected_questions) < num_questions_needed:
            selected_questions.extend(questions_data)
        selected_questions = selected_questions[:num_questions_needed]
    else:
        # Randomly select 50 questions
        selected_questions = random.sample(questions_data, num_questions_needed)
    
    for q_data in selected_questions:
        question = Question.objects.create(
            quiz=quiz,
            text=q_data["question"],
            difficulty=q_data.get("difficulty", "medium"),
            points=10  # Default points per question
        )
        
        for opt_data in q_data["options"]:
            Option.objects.create(
                question=question,
                text=opt_data["text"],
                is_correct=opt_data["is_correct"]
            )

def main():
    """Main function to generate 20 quizzes for each course"""
    User = get_user_model()
    
    # Get or create admin user for course creation
    admin_user, created = User.objects.get_or_create(
        username='admin',
        defaults={
            'email': 'admin@example.com',
            'is_staff': True,
            'is_superuser': True
        }
    )
    if created:
        admin_user.set_password('admin123')
        admin_user.save()
        print("Created admin user")
    
    # Create or get all courses
    created_courses = []
    for course_data in COURSES:
        course, created = Course.objects.get_or_create(
            name=course_data["name"],
            defaults={
                "description": f"Comprehensive course on {course_data['name']} covering all essential topics.",
                "instructor": admin_user
            }
        )
        created_courses.append(course)
        if created:
            print(f"Created course: {course.name}")
    
    # Generate 20 quizzes for each course
    total_quizzes = 0
    quizzes_per_course = 20
    
    for course in created_courses:
        course_category = next((c["category"] for c in COURSES if c["name"] == course.name), "Programming")
        
        for quiz_num in range(1, quizzes_per_course + 1):
            quiz = create_quiz(course, quiz_num)
            add_questions_to_quiz(quiz, course.name, course_category)
            total_quizzes += 1
            print(f"Created quiz {total_quizzes}: {quiz.title} with {quiz.questions.count()} questions")
    
    print(f"\n{'='*50}")
    print(f"SUCCESS! Created {total_quizzes} quizzes for {len(created_courses)} courses")
    print(f"Each course has {quizzes_per_course} quizzes with 50 questions each")
    print(f"{'='*50}")

if __name__ == "__main__":
    main()