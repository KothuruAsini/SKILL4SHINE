import json
import logging
from django.contrib.auth import get_user_model
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import UserRecentActivity

User = get_user_model()
logger = logging.getLogger(__name__)


@csrf_exempt
def save_recent_activity(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body)
        username = data.get('username')
        label = data.get('label', '').strip()
        details = data.get('details', '').strip()
        route = data.get('route', '').strip()

        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)
        if not label:
            return JsonResponse({'error': 'Label is required'}, status=400)
        if not route:
            return JsonResponse({'error': 'Route is required'}, status=400)

        user = User.objects.get(username=username)
        activity, _ = UserRecentActivity.objects.update_or_create(
            user=user,
            defaults={
                'label': label,
                'details': details,
                'route': route,
            }
        )

        return JsonResponse({
            'success': True,
            'recentActivity': {
                'label': activity.label,
                'details': activity.details,
                'route': activity.route,
                'updatedAt': activity.updated_at.isoformat(),
            }
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as exc:
        logger.error(f'Error saving recent activity: {exc}')
        return JsonResponse({'error': str(exc)}, status=500)


@csrf_exempt
def get_recent_activity(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        username = request.GET.get('username', '').strip()
        if not username:
            return JsonResponse({'error': 'Username is required'}, status=400)

        user = User.objects.get(username=username)
        try:
            activity = UserRecentActivity.objects.get(user=user)
            return JsonResponse({
                'success': True,
                'recentActivity': {
                    'label': activity.label,
                    'details': activity.details,
                    'route': activity.route,
                    'updatedAt': activity.updated_at.isoformat(),
                }
            })
        except UserRecentActivity.DoesNotExist:
            return JsonResponse({'success': True, 'recentActivity': None})
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as exc:
        logger.error(f'Error fetching recent activity: {exc}')
        return JsonResponse({'error': str(exc)}, status=500)
