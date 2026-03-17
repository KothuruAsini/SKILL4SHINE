"""
Resume Draft API Views
Handles permanent draft saving, history, editing, and downloading
"""

from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.core.exceptions import ValidationError
from django.db.models import Q
import json
from datetime import datetime
from .models import CustomUser, ResumeDraft
import io
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY


# ==================== SAVE DRAFT ====================

@csrf_exempt
@require_http_methods(["POST"])
def save_resume_draft(request):
    """
    Save a new permanent resume draft or update existing one
    POST: { user_id, title, resume_data, template }
    """
    try:
        data = json.loads(request.body)
        user_id = data.get('user_id')
        title = data.get('title', 'Untitled Resume')
        resume_data = data.get('resume_data')
        template = data.get('template', 'classic')
        draft_id = data.get('draft_id')  # If updating existing draft
        
        if not user_id or not resume_data:
            return JsonResponse({
                'error': 'User ID and resume data are required'
            }, status=400)
        
        # Get user
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)
        
        # Create or update draft
        if draft_id:
            # Update existing draft
            try:
                draft = ResumeDraft.objects.get(id=draft_id, user=user)
                draft.title = title
                draft.resume_data = resume_data
                draft.template = template
                draft.save()
                message = 'Draft updated successfully'
                created = False
            except ResumeDraft.DoesNotExist:
                return JsonResponse({'error': 'Draft not found'}, status=404)
        else:
            # Create new draft
            # Deactivate other active drafts
            ResumeDraft.objects.filter(user=user, is_active=True).update(is_active=False)
            
            draft = ResumeDraft.objects.create(
                user=user,
                title=title,
                resume_data=resume_data,
                template=template,
                is_active=True
            )
            message = 'Draft saved successfully'
            created = True
        
        return JsonResponse({
            'success': True,
            'message': message,
            'draft': {
                'id': draft.id,
                'title': draft.title,
                'template': draft.template,
                'version': draft.version,
                'is_active': draft.is_active,
                'created_at': draft.created_at.isoformat(),
                'updated_at': draft.updated_at.isoformat()
            },
            'created': created
        })
        
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== GET DRAFT HISTORY ====================

@csrf_exempt
@require_http_methods(["GET"])
def get_resume_drafts(request):
    """
    Get all resume drafts for a user (history)
    GET: ?user_id=123
    """
    try:
        user_id = request.GET.get('user_id')
        
        if not user_id:
            return JsonResponse({'error': 'User ID is required'}, status=400)
        
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)
        
        # Get all drafts for user
        drafts = ResumeDraft.objects.filter(user=user).order_by('-updated_at')
        
        drafts_list = [{
            'id': draft.id,
            'title': draft.title,
            'template': draft.template,
            'version': draft.version,
            'is_active': draft.is_active,
            'created_at': draft.created_at.isoformat(),
            'updated_at': draft.updated_at.isoformat(),
            'preview': {
                'fullName': draft.resume_data.get('personalInfo', {}).get('fullName', 'N/A'),
                'email': draft.resume_data.get('personalInfo', {}).get('email', 'N/A'),
            }
        } for draft in drafts]
        
        return JsonResponse({
            'success': True,
            'drafts': drafts_list,
            'count': len(drafts_list)
        })
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== GET SPECIFIC DRAFT ====================

@csrf_exempt
@require_http_methods(["GET"])
def get_resume_draft(request, draft_id):
    """
    Get a specific resume draft by ID
    GET: /api/resume-draft/<draft_id>/
    """
    try:
        user_id = request.GET.get('user_id')
        
        if not user_id:
            return JsonResponse({'error': 'User ID is required'}, status=400)
        
        try:
            draft = ResumeDraft.objects.get(id=draft_id, user_id=user_id)
        except ResumeDraft.DoesNotExist:
            return JsonResponse({'error': 'Draft not found'}, status=404)
        
        return JsonResponse({
            'success': True,
            'draft': {
                'id': draft.id,
                'title': draft.title,
                'resume_data': draft.resume_data,
                'template': draft.template,
                'version': draft.version,
                'is_active': draft.is_active,
                'created_at': draft.created_at.isoformat(),
                'updated_at': draft.updated_at.isoformat()
            }
        })
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== DELETE DRAFT ====================

@csrf_exempt
@require_http_methods(["DELETE"])
def delete_resume_draft(request, draft_id):
    """
    Delete a specific resume draft
    DELETE: /api/resume-draft/<draft_id>/
    """
    try:
        # Get user_id from query params or request body
        if request.content_type == 'application/json' and request.body:
            data = json.loads(request.body)
            user_id = data.get('user_id')
        else:
            user_id = request.GET.get('user_id')
        
        if not user_id:
            return JsonResponse({'error': 'User ID is required'}, status=400)
        
        try:
            draft = ResumeDraft.objects.get(id=draft_id, user_id=user_id)
            draft.delete()
            
            return JsonResponse({
                'success': True,
                'message': 'Draft deleted successfully'
            })
        except ResumeDraft.DoesNotExist:
            return JsonResponse({'error': 'Draft not found'}, status=404)
        
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== ACTIVATE DRAFT ====================

@csrf_exempt
@require_http_methods(["POST"])
def activate_resume_draft(request, draft_id):
    """
    Set a draft as active (current working draft)
    POST: /api/resume-draft/<draft_id>/activate/
    """
    try:
        data = json.loads(request.body)
        user_id = data.get('user_id')
        
        if not user_id:
            return JsonResponse({'error': 'User ID is required'}, status=400)
        
        try:
            user = CustomUser.objects.get(id=user_id)
            draft = ResumeDraft.objects.get(id=draft_id, user=user)
            
            # Deactivate all other drafts
            ResumeDraft.objects.filter(user=user).update(is_active=False)
            
            # Activate this draft
            draft.is_active = True
            draft.save()
            
            return JsonResponse({
                'success': True,
                'message': 'Draft activated successfully'
            })
        except ResumeDraft.DoesNotExist:
            return JsonResponse({'error': 'Draft not found'}, status=404)
        except CustomUser.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)
        
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== DOWNLOAD DRAFT AS PDF ====================

@csrf_exempt
@require_http_methods(["GET", "POST"])
def download_resume_draft_pdf(request, draft_id):
    """
    Download resume draft as PDF
    GET/POST: /api/resume-draft/<draft_id>/download/pdf/
    """
    try:
        # Get user_id
        if request.method == "POST":
            data = json.loads(request.body)
            user_id = data.get('user_id')
        else:
            user_id = request.GET.get('user_id')
        
        if not user_id:
            return JsonResponse({'error': 'User ID is required'}, status=400)
        
        try:
            draft = ResumeDraft.objects.get(id=draft_id, user_id=user_id)
        except ResumeDraft.DoesNotExist:
            return JsonResponse({'error': 'Draft not found'}, status=404)
        
        # Generate PDF
        buffer = io.BytesIO()
        # A4 = 210mm x 297mm, margins = 19mm (matching frontend exactly)
        # 1mm = 2.83465 points
        margin_points = 19 * 2.83465  # 19mm = ~53.86 points
        doc = SimpleDocTemplate(buffer, pagesize=A4,
                              topMargin=margin_points,
                              bottomMargin=margin_points,
                              leftMargin=margin_points,
                              rightMargin=margin_points)
        
        story = []
        styles = getSampleStyleSheet()
        
        # Custom styles matching frontend exactly
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=28,
            textColor=colors.HexColor('#1e293b'),
            spaceAfter=12,  # 3mm
            alignment=TA_CENTER,
            fontName='Helvetica-Bold',
            leading=32
        )
        
        contact_style = ParagraphStyle(
            'ContactStyle',
            parent=styles['Normal'],
            fontSize=10,
            textColor=colors.HexColor('#475569'),
            spaceAfter=12,  # Space before line
            alignment=TA_CENTER,
            fontName='Helvetica'
        )
        
        heading_style = ParagraphStyle(
            'CustomHeading',
            parent=styles['Heading2'],
            fontSize=13,
            textColor=colors.HexColor('#2563eb'),
            spaceAfter=12,  # 3mm
            spaceBefore=18,  # 5mm
            fontName='Helvetica-Bold',
            textTransform='uppercase',
            leading=16
        )
        
        normal_style = ParagraphStyle(
            'CustomNormal',
            parent=styles['Normal'],
            fontSize=10,
            spaceAfter=6,  # 1.5mm
            textColor=colors.HexColor('#334155'),
            leading=14,
            alignment=TA_JUSTIFY
        )
        
        position_style = ParagraphStyle(
            'PositionStyle',
            parent=styles['Normal'],
            fontSize=11,
            textColor=colors.HexColor('#0f172a'),
            fontName='Helvetica-Bold',
            spaceAfter=6  # 1.5mm
        )
        
        company_style = ParagraphStyle(
            'CompanyStyle',
            parent=styles['Normal'],
            fontSize=10,
            textColor=colors.HexColor('#475569'),
            fontName='Helvetica-Oblique',
            spaceAfter=6  # 1.5mm
        )
        
        # Extract resume data
        resume_data = draft.resume_data
        personal_info = resume_data.get('personalInfo', {})
        
        # Add header with blue line separator
        story.append(Paragraph(personal_info.get('fullName', 'N/A').upper(), title_style))
        
        contact_parts = []
        if personal_info.get('email'):
            contact_parts.append(personal_info.get('email'))
        if personal_info.get('phone'):
            contact_parts.append(personal_info.get('phone'))
        if personal_info.get('location'):
            contact_parts.append(personal_info.get('location'))
        
        contact_info = ' <font color="#2563eb">•</font> '.join(contact_parts)
        story.append(Paragraph(contact_info, contact_style))
        
        # Add horizontal line separator (3px solid blue)
        story.append(HRFlowable(width="100%", thickness=3, color=colors.HexColor('#2563eb'), spaceAfter=24))  # 6mm space
        
        # Add summary
        if resume_data.get('summary'):
            story.append(Paragraph('PROFESSIONAL SUMMARY', heading_style))
            story.append(Paragraph(resume_data.get('summary', ''), normal_style))
            story.append(Spacer(1, 18))  # 5mm space
        
        # Add experience
        experience = resume_data.get('experience', [])
        if experience:
            story.append(Paragraph('WORK EXPERIENCE', heading_style))
            for exp in experience:
                # Position and dates on same line
                position = exp.get('position', 'N/A')
                company = exp.get('company', 'N/A')
                start_date = exp.get('startDate', '')
                end_date = exp.get('endDate', 'Present')
                
                story.append(Paragraph(f"<b>{position}</b>", position_style))
                story.append(Paragraph(f"<i>{company}</i> | {start_date} - {end_date}", company_style))
                
                if exp.get('description'):
                    story.append(Paragraph(exp.get('description', ''), normal_style))
                story.append(Spacer(1, 12))  # 3mm space
        
        # Add education
        education = resume_data.get('education', [])
        if education:
            story.append(Paragraph('EDUCATION', heading_style))
            for edu in education:
                degree = edu.get('degree', 'N/A')
                school = edu.get('school', 'N/A')
                grad_date = edu.get('graduationDate', 'N/A')
                
                story.append(Paragraph(f"<b>{degree}</b>", position_style))
                story.append(Paragraph(f"<i>{school}</i> | {grad_date}", company_style))
                
                if edu.get('details'):
                    story.append(Paragraph(edu.get('details', ''), normal_style))
                story.append(Spacer(1, 12))  # 3mm space
        
        # Add skills with styled badges
        skills = resume_data.get('skills', [])
        if skills:
            story.append(Paragraph('SKILLS & COMPETENCIES', heading_style))
            # Create visual skill badges
            skills_text = ' | '.join([f"<b>{skill}</b>" for skill in skills])
            story.append(Paragraph(skills_text, normal_style))
            story.append(Spacer(1, 18))  # 5mm space
        
        # Add certifications
        certifications = resume_data.get('certifications', [])
        if certifications:
            story.append(Paragraph('CERTIFICATIONS & LICENSES', heading_style))
            for cert in certifications:
                cert_name = cert.get('name', 'N/A')
                issuer = cert.get('issuer', 'N/A')
                cert_date = cert.get('date', 'N/A')
                
                story.append(Paragraph(f"<b>{cert_name}</b>", position_style))
                story.append(Paragraph(f"<i>{issuer}</i> | {cert_date}", company_style))
                story.append(Spacer(1, 9))  # 2.5mm space
                story.append(Spacer(1, 0.05*inch))
        
        # Build PDF
        doc.build(story)
        buffer.seek(0)
        
        # Create response
        response = HttpResponse(buffer.getvalue(), content_type='application/pdf')
        filename = f"{draft.title.replace(' ', '_')}_{datetime.now().strftime('%Y%m%d')}.pdf"
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        
        return response
        
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ==================== DOWNLOAD DRAFT AS DOC ====================

@csrf_exempt
@require_http_methods(["GET", "POST"])
def download_resume_draft_doc(request, draft_id):
    """
    Download resume draft as DOCX (Word document)
    GET/POST: /api/resume-draft/<draft_id>/download/doc/
    """
    try:
        # Try importing python-docx
        try:
            from docx import Document
            from docx.shared import Pt, RGBColor, Inches
            from docx.enum.text import WD_ALIGN_PARAGRAPH
        except ImportError:
            return JsonResponse({
                'error': 'python-docx library not installed. Install with: pip install python-docx'
            }, status=500)
        
        # Get user_id
        if request.method == "POST":
            data = json.loads(request.body)
            user_id = data.get('user_id')
        else:
            user_id = request.GET.get('user_id')
        
        if not user_id:
            return JsonResponse({'error': 'User ID is required'}, status=400)
        
        try:
            draft = ResumeDraft.objects.get(id=draft_id, user_id=user_id)
        except ResumeDraft.DoesNotExist:
            return JsonResponse({'error': 'Draft not found'}, status=404)
        
        # Create document with modern styling
        doc = Document()
        
        # Set document margins (A4 format)
        sections = doc.sections
        for section in sections:
            section.top_margin = Inches(0.75)
            section.bottom_margin = Inches(0.75)
            section.left_margin = Inches(0.75)
            section.right_margin = Inches(0.75)
        
        # Extract resume data
        resume_data = draft.resume_data
        personal_info = resume_data.get('personalInfo', {})
        
        # Add personal info with modern styling (centered, bold, large)
        name = doc.add_paragraph()
        name.alignment = WD_ALIGN_PARAGRAPH.CENTER
        name_run = name.add_run(personal_info.get('fullName', 'N/A').upper())
        name_run.font.size = Pt(28)
        name_run.font.bold = True
        name_run.font.color.rgb = RGBColor(30, 41, 59)  # Dark blue-gray
        
        # Contact info with modern styling
        contact = doc.add_paragraph()
        contact.alignment = WD_ALIGN_PARAGRAPH.CENTER
        contact_parts = []
        if personal_info.get('email'):
            contact_parts.append(personal_info.get('email'))
        if personal_info.get('phone'):
            contact_parts.append(personal_info.get('phone'))
        if personal_info.get('location'):
            contact_parts.append(personal_info.get('location'))
        
        contact_text = ' • '.join(contact_parts)
        contact_run = contact.add_run(contact_text)
        contact_run.font.size = Pt(10)
        contact_run.font.color.rgb = RGBColor(71, 85, 105)
        
        # Add horizontal line separator
        doc.add_paragraph('_' * 80)
        
        # Add summary with modern heading
        if resume_data.get('summary'):
            doc.add_paragraph()
            summary_heading = doc.add_heading('PROFESSIONAL SUMMARY', level=1)
            summary_heading.runs[0].font.color.rgb = RGBColor(37, 99, 235)  # Blue
            summary_para = doc.add_paragraph(resume_data.get('summary', ''))
            summary_para.runs[0].font.size = Pt(10)
        
        # Add experience with improved formatting
        experience = resume_data.get('experience', [])
        if experience:
            exp_heading = doc.add_heading('WORK EXPERIENCE', level=1)
            exp_heading.runs[0].font.color.rgb = RGBColor(37, 99, 235)
            
            for exp in experience:
                # Position (bold)
                position_para = doc.add_paragraph()
                position_run = position_para.add_run(exp.get('position', 'N/A'))
                position_run.bold = True
                position_run.font.size = Pt(11)
                position_run.font.color.rgb = RGBColor(15, 23, 42)
                
                # Company and dates (italic)
                company_para = doc.add_paragraph()
                company_text = f"{exp.get('company', 'N/A')} | {exp.get('startDate', '')} - {exp.get('endDate', 'Present')}"
                company_run = company_para.add_run(company_text)
                company_run.italic = True
                company_run.font.size = Pt(10)
                company_run.font.color.rgb = RGBColor(71, 85, 105)
                
                # Description
                if exp.get('description'):
                    desc_para = doc.add_paragraph(exp.get('description', ''))
                    desc_para.runs[0].font.size = Pt(10)
        
        # Add education
        education = resume_data.get('education', [])
        if education:
            edu_heading = doc.add_heading('EDUCATION', level=1)
            edu_heading.runs[0].font.color.rgb = RGBColor(37, 99, 235)
            
            for edu in education:
                # Degree (bold)
                degree_para = doc.add_paragraph()
                degree_run = degree_para.add_run(edu.get('degree', 'N/A'))
                degree_run.bold = True
                degree_run.font.size = Pt(11)
                
                # School and date (italic)
                school_para = doc.add_paragraph()
                school_text = f"{edu.get('school', 'N/A')} | {edu.get('graduationDate', 'N/A')}"
                school_run = school_para.add_run(school_text)
                school_run.italic = True
                school_run.font.size = Pt(10)
                school_run.font.color.rgb = RGBColor(71, 85, 105)
                
                # Details
                if edu.get('details'):
                    details_para = doc.add_paragraph(edu.get('details', ''))
                    details_para.runs[0].font.size = Pt(10)
        
        # Add skills with modern styling
        skills = resume_data.get('skills', [])
        if skills:
            skills_heading = doc.add_heading('SKILLS & COMPETENCIES', level=1)
            skills_heading.runs[0].font.color.rgb = RGBColor(37, 99, 235)
            skills_para = doc.add_paragraph(' | '.join(skills))
            skills_para.runs[0].font.size = Pt(10)
            skills_para.runs[0].font.bold = True
        
        # Add certifications
        certifications = resume_data.get('certifications', [])
        if certifications:
            cert_heading = doc.add_heading('CERTIFICATIONS & LICENSES', level=1)
            cert_heading.runs[0].font.color.rgb = RGBColor(37, 99, 235)
            
            for cert in certifications:
                # Certification name (bold)
                cert_name_para = doc.add_paragraph()
                cert_name_run = cert_name_para.add_run(cert.get('name', 'N/A'))
                cert_name_run.bold = True
                cert_name_run.font.size = Pt(11)
                
                # Issuer and date (italic)
                issuer_para = doc.add_paragraph()
                issuer_text = f"{cert.get('issuer', 'N/A')} | {cert.get('date', 'N/A')}"
                issuer_run = issuer_para.add_run(issuer_text)
                issuer_run.italic = True
                issuer_run.font.size = Pt(10)
                issuer_run.font.color.rgb = RGBColor(71, 85, 105)
        
        # Save to buffer
        buffer = io.BytesIO()
        doc.save(buffer)
        buffer.seek(0)
        
        # Create response
        response = HttpResponse(
            buffer.getvalue(),
            content_type='application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        )
        filename = f"{draft.title.replace(' ', '_')}_{datetime.now().strftime('%Y%m%d')}.docx"
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        
        return response
        
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
