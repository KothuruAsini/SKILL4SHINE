from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
import os
from .models import CustomUser, Resume
from django.contrib.auth.decorators import login_required
from django.utils.text import slugify


def get_user_from_request(request):
    """Extract user from request token or session"""
    try:
        auth_header = request.headers.get('Authorization', '')
        if auth_header.startswith('Bearer '):
            token = auth_header[7:]
            from .models import Token
            try:
                token_obj = Token.objects.get(key=token)
                return token_obj.user
            except Token.DoesNotExist:
                pass

        if hasattr(request, 'user') and request.user.is_authenticated:
            return request.user
    except Exception:
        pass

    return None


@csrf_exempt
@require_http_methods(["GET", "POST"])
def resume_api_view(request, user_id=None):
    """
    GET: Retrieve user's resume data
    POST: Save/Update user's resume data
    """
    
    if request.method == "GET":
        if not user_id:
            return JsonResponse({'error': 'User ID is required'}, status=400)
        
        try:
            # Try to get the resume from database
            resume = Resume.objects.filter(user_id=user_id).first()
            
            if resume:
                return JsonResponse({
                    'user_id': user_id,
                    'resume_data': resume.resume_data,
                    'template': resume.template,
                    'updated_at': resume.updated_at.isoformat()
                })
            else:
                # Return empty resume data if not found
                return JsonResponse({
                    'user_id': user_id,
                    'resume_data': None,
                    'template': 'Classic',
                    'message': 'No resume found for this user'
                })
                
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    
    elif request.method == "POST":
        try:
            data = json.loads(request.body)
            user_id = data.get('user_id')
            resume_data = data.get('resume_data')
            template = data.get('template', 'Classic')
            
            if not user_id or not resume_data:
                return JsonResponse({'error': 'User ID and resume data are required'}, status=400)
            
            # Check if user exists
            try:
                user = CustomUser.objects.get(id=user_id)
            except CustomUser.DoesNotExist:
                return JsonResponse({'error': 'User not found'}, status=404)
            
            # Save or update resume
            resume, created = Resume.objects.update_or_create(
                user=user,
                defaults={
                    'resume_data': resume_data,
                    'template': template
                }
            )
            
            return JsonResponse({
                'success': True,
                'message': 'Resume saved successfully',
                'user_id': user_id,
                'template': template,
                'created': created,
                'updated_at': resume.updated_at.isoformat()
            })
            
        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON data'}, status=400)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def enhance_resume_content(request):
    """
    AI-powered content enhancement
    Uses Gemini via server-side API key when available
    Authentication is optional - supports both token and user_id/username
    """
    try:
        # Try to get user from token first
        user = get_user_from_request(request)
        
        # If no user from token, try to get from request data
        if not user:
            try:
                data = json.loads(request.body) if request.body else {}
                user_id = data.get('user_id')
                username = data.get('username')
                
                # Validate user_id
                if user_id and user_id != 'undefined' and user_id != 'null':
                    try:
                        user_id = int(user_id)
                        user = CustomUser.objects.filter(id=user_id).first()
                    except (ValueError, TypeError):
                        pass
                
                # Try username if user_id didn't work
                if not user and username:
                    user = CustomUser.objects.filter(username=username).first()
            except:
                pass
        
        # Authentication is optional for AI features
        # Continue even without user for public access
        
        data = json.loads(request.body)
        section = data.get('section')
        content = data.get('content')
        text = data.get('text')
        suggestion_type = data.get('suggestion_type')
        content_type = data.get('content_type')
        prompt_override = data.get('prompt')
        profile_context = data.get('profile')
        resume_context = data.get('resume')

        if not content and text:
            content = text

        if not section:
            section = suggestion_type or content_type or 'General Enhancement'

        if not content:
            return JsonResponse({'error': 'Content is required'}, status=400)

        enhanced_content = generate_ai_enhancement(
            content=content,
            section=section,
            suggestion_type=suggestion_type,
            content_type=content_type,
            prompt_override=prompt_override,
            profile_context=profile_context,
            resume_context=resume_context
        )
        
        return JsonResponse({
            'success': True,
            'enhanced_text': enhanced_content,
            'enhanced_content': enhanced_content,
            'original_length': len(content),
            'enhanced_length': len(enhanced_content)
        })
        
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def parse_resume_text(request):
    """
    Parse resume text and extract structured data
    """
    try:
        data = json.loads(request.body)
        text = data.get('text')
        
        if not text:
            return JsonResponse({'error': 'Text is required'}, status=400)
        
        # TODO: Implement AI-powered parsing
        # For now, return a basic parsed structure
        parsed_data = parse_resume_with_ai(text)
        
        return JsonResponse({
            'success': True,
            'parsed_data': parsed_data
        })
        
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


def enhance_text_with_ai(content, section):
    """
    Placeholder for AI enhancement
    Replace with actual AI API integration (OpenAI, Gemini, etc.)
    """
    # Simpleenhancement for now
    if section == "Professional Summary":
        return f"{content}\n\nDemonstrated expertise in leading cross-functional teams and delivering innovative solutions that drive business growth."
    elif section == "Work Experience Description":
        return f"{content}\n• Implemented best practices and industry standards\n• Collaborated with stakeholders to achieve project goals"
    else:
        return content


def generate_ai_enhancement(content, section, suggestion_type=None, content_type=None, prompt_override=None, profile_context=None, resume_context=None):
    """Generate enhanced content using Gemini when available, with fallback"""
    prompt = build_enhancement_prompt(
        content=content,
        section=section,
        suggestion_type=suggestion_type,
        content_type=content_type,
        prompt_override=prompt_override,
        profile_context=profile_context,
        resume_context=resume_context
    )

    gemini_key = os.getenv('GEMINI_API_KEY')
    if gemini_key and gemini_key.strip():
        try:
            import google.generativeai as genai
            genai.configure(api_key=gemini_key)
            model = genai.GenerativeModel('gemini-pro')
            response = model.generate_content(prompt)
            result_text = getattr(response, 'text', None)
            if result_text:
                return result_text.strip()
        except Exception as e:
            print(f"[WARNING] Gemini API failed: {str(e)}")
            # Don't raise - fall through to fallback
    
    # Fallback: Return enhanced content using simple template
    return generate_ai_enhancement_fallback(
        content=content,
        section=section,
        suggestion_type=suggestion_type,
        profile_context=profile_context,
        resume_context=resume_context
    )


def generate_ai_enhancement_fallback(content, section, suggestion_type=None, profile_context=None, resume_context=None):
    """Fallback content enhancement when AI API is unavailable"""
    enhanced = f"""
[AI Career Coach Insights - {section}]

{content}

Key Improvements:
• Use strong action verbs to demonstrate impact
• Quantify achievements with specific metrics and results
• Highlight skills and technologies relevant to target roles
• Keep descriptions concise yet impactful

Suggestions:
• Lead with your strongest accomplishments
• Include metrics: percentages, growth, scale of projects
• Map your skills to job descriptions you're targeting
• Review for grammar, spelling, and clarity
""".strip()
    
    return enhanced


def build_enhancement_prompt(content, section, suggestion_type=None, content_type=None, prompt_override=None, profile_context=None, resume_context=None):
    """Build a prompt for AI enhancement with optional context"""
    if prompt_override:
        return prompt_override

    context_chunks = []
    if profile_context:
        context_chunks.append(f"Profile Data: {json.dumps(profile_context)}")
    if resume_context:
        context_chunks.append(f"Resume Data: {json.dumps(resume_context)}")

    context_block = "\n".join(context_chunks)
    focus_line = f"Focus: {suggestion_type or section}"
    content_kind = f"Content Type: {content_type or 'general'}"

    return (
        "You are a career coach and professional resume editor. "
        "Improve the content for clarity, impact, and professionalism. "
        "Use action verbs, tighten phrasing, and keep the original meaning. "
        "Return only the improved text without extra labels.\n\n"
        f"{focus_line}\n"
        f"{content_kind}\n"
        f"{context_block}\n\n"
        f"Original Content:\n{content}\n\n"
        "Improved Content:"
    )


def parse_resume_with_ai(text):
    """
    Placeholder for AI parsing
    Replace with actual AI API integration
    """
    import re
    
    # Very basic parsing - replace with AI model
    parsed = {
        'personalInfo': {
            'fullName': '',
            'location': '',
            'email': '',
            'phone': '',
            'website': ''
        },
        'summary': '',
        'experience': [],
        'education': [],
        'projects': [],
        'skills': [],
        'toolsAndTech': [],
        'languages': [],
        'certifications': [],
        'socialLinks': [],
        'achievements': [],
        'internships': []
    }
    
    # Extract email
    email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    emails = re.findall(email_pattern, text)
    if emails:
        parsed['personalInfo']['email'] = emails[0]
    
    # Extract phone
    phone_pattern = r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}'
    phones = re.findall(phone_pattern, text)
    if phones:
        parsed['personalInfo']['phone'] = ''.join(phones[0]) if isinstance(phones[0], tuple) else phones[0]
    
    # Extract first line as name (basic assumption)
    lines = text.strip().split('\n')
    if lines:
        parsed['personalInfo']['fullName'] = lines[0].strip()
    
    # Add a default summary
    parsed['summary'] = 'Professional summary parsed from uploaded resume.'
    
    return parsed


@csrf_exempt
@require_http_methods(["GET"])
def get_all_resumes(request, user_id):
    """
    Get all resumes created by a user with enhanced preview data
    """
    try:
        resumes = Resume.objects.filter(user_id=user_id).order_by('-updated_at')
        
        resume_list = []
        for resume in resumes:
            # Try to parse resume_data for better preview
            resume_name = f"Resume #{resume.id}"
            preview_text = ""
            
            try:
                if resume.resume_data:
                    data = json.loads(resume.resume_data)
                    # Try to get personal info for name
                    if isinstance(data, dict):
                        if 'personalInfo' in data and isinstance(data['personalInfo'], dict):
                            full_name = data['personalInfo'].get('fullName', '')
                            if full_name:
                                resume_name = f"{full_name}'s Resume"
                        
                        # Create preview text
                        preview_parts = []
                        if 'summary' in data and data['summary']:
                            preview_parts.append(data['summary'])
                        if 'experience' in data and isinstance(data['experience'], list) and data['experience']:
                            exp = data['experience'][0]
                            if isinstance(exp, dict):
                                position = exp.get('position', '')
                                company = exp.get('company', '')
                                if position or company:
                                    preview_parts.append(f"{position} at {company}")
                        
                        preview_text = ' | '.join(preview_parts) if preview_parts else resume.resume_data[:150]
                    else:
                        preview_text = str(resume.resume_data)[:150]
            except:
                preview_text = str(resume.resume_data)[:150] if resume.resume_data else ""
            
            resume_list.append({
                'id': resume.id,
                'name': resume_name,
                'template': resume.template,
                'created_at': resume.created_at.isoformat(),
                'updated_at': resume.updated_at.isoformat(),
                'preview': preview_text
            })
        
        return JsonResponse({
            'success': True,
            'resumes': resume_list,
            'count': len(resume_list)
        })
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET"])
def get_resume_by_id(request, resume_id):
    """
    Get a specific resume by ID
    """
    try:
        resume = Resume.objects.get(id=resume_id)
        
        return JsonResponse({
            'success': True,
            'id': resume.id,
            'resume_data': resume.resume_data,
            'template': resume.template,
            'created_at': resume.created_at.isoformat(),
            'updated_at': resume.updated_at.isoformat()
        })
        
    except Resume.DoesNotExist:
        return JsonResponse({'error': 'Resume not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def autosave_resume(request):
    """
    Auto-save resume draft with minimal validation
    Supports both authenticated and unauthenticated requests
    """
    try:
        data = json.loads(request.body)
        user_id = data.get('user_id')
        resume_data = data.get('resume_data')
        template = data.get('template', 'Classic')
        
        if not user_id or not resume_data:
            return JsonResponse({'error': 'User ID and resume data are required'}, status=400)
        
        # Try to get user
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)
        
        # Auto-save or update resume (silent - no notifications)
        resume, created = Resume.objects.update_or_create(
            user=user,
            defaults={
                'resume_data': resume_data,
                'template': template
            }
        )
        
        return JsonResponse({
            'success': True,
            'message': 'Auto-saved',
            'user_id': user_id,
            'created': created,
            'timestamp': resume.updated_at.isoformat()
        })
        
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["DELETE"])
def delete_resume(request, resume_id):
    """
    Delete a specific resume
    """
    try:
        resume = Resume.objects.get(id=resume_id)
        resume.delete()
        
        return JsonResponse({
            'success': True,
            'message': 'Resume deleted successfully'
        })
        
    except Resume.DoesNotExist:
        return JsonResponse({'error': 'Resume not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


EXPORT_BASE_CSS = """
@page { size: A4; margin: 15mm; }
body { font-family: Arial, Helvetica, sans-serif; color: #111; font-size: 12px; }
h1, h2, h3, h4 { margin: 0 0 6px 0; }
p { margin: 0 0 8px 0; line-height: 1.6; }
.resume-template { width: 100%; }
.section { margin-bottom: 16px; }
.entry { margin-bottom: 12px; }
.entry-head { display: flex; justify-content: space-between; gap: 12px; }
.contact { display: flex; flex-wrap: wrap; gap: 8px; }
"""


def _safe_filename(value, default_name):
    cleaned = slugify(value or "")
    return cleaned or default_name


def _wrap_html_for_export(html_fragment):
    return (
        "<!DOCTYPE html>"
        "<html><head><meta charset=\"utf-8\">"
        f"<style>{EXPORT_BASE_CSS}</style>"
        "</head><body>"
        f"{html_fragment}"
        "</body></html>"
    )


@csrf_exempt
@require_http_methods(["POST"])
def download_resume_doc(request):
    try:
        data = json.loads(request.body)
        html_fragment = data.get('html')
        filename = _safe_filename(data.get('filename'), 'resume')

        if not html_fragment:
            return JsonResponse({'error': 'html is required'}, status=400)

        try:
            from docx import Document
            from docx.shared import Pt, RGBColor, Inches
            from docx.enum.text import WD_PARAGRAPH_ALIGNMENT
            import re
            from html.parser import HTMLParser
        except ImportError:
            return JsonResponse(
                {'error': 'DOCX export requires python-docx. Install it with: pip install python-docx'},
                status=501
            )

        # Strip HTML tags and extract text
        class MLStripper(HTMLParser):
            def __init__(self):
                super().__init__()
                self.reset()
                self.strict = False
                self.convert_charrefs = True
                self.text = []
                self.in_tag = False

            def handle_starttag(self, tag, attrs):
                self.in_tag = True
                if tag.lower() in ['p', 'div', 'h1', 'h2', 'h3', 'br']:
                    self.text.append('\n')

            def handle_endtag(self, tag):
                self.in_tag = False
                if tag.lower() in ['p', 'div', 'li']:
                    self.text.append('\n')

            def handle_data(self, data):
                self.text.append(data)

            def get_data(self):
                return ''.join(self.text).strip()

        # Parse HTML and extract text
        stripper = MLStripper()
        stripper.feed(html_fragment)
        content = stripper.get_data()

        # Create DOCX document
        doc = Document()

        # Parse content and add to document
        lines = content.split('\n')
        for line in lines:
            line = line.strip()
            if line:
                # Determine paragraph style based on content
                p = doc.add_paragraph(line)
                # Default font
                for run in p.runs:
                    run.font.size = Pt(11)
                    run.font.name = 'Calibri'

        # Save to bytes
        from io import BytesIO
        doc_bytes = BytesIO()
        doc.save(doc_bytes)
        doc_bytes.seek(0)

        response = HttpResponse(
            doc_bytes.getvalue(),
            content_type='application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        )
        response['Content-Disposition'] = f'attachment; filename="{filename}.docx"'
        return response

    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        import traceback
        traceback.print_exc()
        return JsonResponse({'error': f'DOC export failed: {str(e)}'}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def download_resume_pdf(request):
    try:
        data = json.loads(request.body)
        html_fragment = data.get('html')
        filename = _safe_filename(data.get('filename'), 'resume')

        if not html_fragment:
            return JsonResponse({'error': 'html is required'}, status=400)

        try:
            from weasyprint import HTML, CSS
        except Exception:
            return JsonResponse(
                {'error': 'PDF export requires weasyprint. Install it to enable this endpoint.'},
                status=501
            )

        html_doc = _wrap_html_for_export(html_fragment)
        base_url = request.build_absolute_uri('/')
        pdf_bytes = HTML(string=html_doc, base_url=base_url).write_pdf(
            stylesheets=[CSS(string=EXPORT_BASE_CSS)]
        )

        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="{filename}.pdf"'
        return response
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
