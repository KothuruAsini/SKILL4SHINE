from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from .permissions import IsRecruiter
from .models import RecruiterProfile

@api_view(['POST'])
@permission_classes([IsAuthenticated, IsRecruiter])
@parser_classes([MultiPartParser, FormParser])
def upload_recruiter_avatar(request):
    """Upload or update recruiter avatar/profile picture"""
    profile = request.user.recruiter_profile
    avatar_file = request.FILES.get('avatar')
    if not avatar_file:
        return Response({'error': 'No file provided'}, status=400)
    profile.user.profile_picture = avatar_file
    profile.user.save()
    return Response({'avatar_url': profile.user.profile_picture.url})
