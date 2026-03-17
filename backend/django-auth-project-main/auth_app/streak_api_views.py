"""
Streak tracking API views for daily visit tracking
Similar to GitHub contributions, Unstop, etc.
"""
import json
import calendar
from datetime import datetime, timedelta
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.utils import timezone
from .models import DailyVisit, UserStreak, CustomUser


def get_user_from_request(request):
    """Extract user from request"""
    try:
        auth_header = request.headers.get('Authorization', '')
        if auth_header.startswith('Bearer '):
            token = auth_header[7:]
            # Try to find user by token
            from .models import Token
            try:
                token_obj = Token.objects.get(key=token)
                return token_obj.user
            except Token.DoesNotExist:
                pass
        
        if hasattr(request, 'user') and request.user.is_authenticated:
            return request.user
    except:
        pass
    
    return None


@csrf_exempt
@require_http_methods(["POST"])
def track_visit(request):
    """Track user visit and update streak"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        today = timezone.now().date()
        
        # Get or create today's visit
        visit, created = DailyVisit.objects.get_or_create(
            user=user,
            date=today
        )
        
        # Get or create user streak
        streak, _ = UserStreak.objects.get_or_create(user=user)
        
        # If this is a new visit today
        if created:
            yesterday = today - timedelta(days=1)
            yesterday_visit = DailyVisit.objects.filter(
                user=user,
                date=yesterday
            ).exists()
            
            # Check if streak should continue or reset
            last_visit = DailyVisit.objects.filter(
                user=user,
                date__lt=today
            ).latest('date') if DailyVisit.objects.filter(user=user, date__lt=today).exists() else None
            
            if last_visit:
                days_since_last = (today - last_visit.date).days
                
                if days_since_last == 1:
                    # Continue streak
                    streak.current_streak += 1
                    if streak.current_streak > streak.longest_streak:
                        streak.longest_streak = streak.current_streak
                else:
                    # Reset streak (skipped day)
                    streak.current_streak = 1
            else:
                # First visit
                streak.current_streak = 1
                if streak.longest_streak == 0:
                    streak.longest_streak = 1
            
            streak.last_visited = today
            streak.total_days = DailyVisit.objects.filter(user=user).count()
            streak.save()
            
            return JsonResponse({
                'message': 'Visit tracked successfully',
                'visited_today': True,
                'streak': {
                    'current': streak.current_streak,
                    'longest': streak.longest_streak,
                    'total_days': streak.total_days,
                    'last_visited': streak.last_visited.isoformat()
                }
            }, status=200)
        else:
            # Already visited today
            return JsonResponse({
                'message': 'Already visited today',
                'visited_today': False,
                'streak': {
                    'current': streak.current_streak,
                    'longest': streak.longest_streak,
                    'total_days': streak.total_days,
                    'last_visited': streak.last_visited.isoformat() if streak.last_visited else None
                }
            }, status=200)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET"])
def get_streak_info(request):
    """Get current streak information"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        streak, _ = UserStreak.objects.get_or_create(user=user)
        today = timezone.now().date()
        effective_current = streak.current_streak

        if streak.last_visited:
            days_since_last = (today - streak.last_visited).days
            if days_since_last > 1:
                effective_current = 0
                if streak.current_streak != 0:
                    streak.current_streak = 0
                    streak.save(update_fields=['current_streak', 'updated_at'])
        else:
            effective_current = 0
        
        return JsonResponse({
            'streak': {
                'current': effective_current,
                'longest': streak.longest_streak,
                'total_days': streak.total_days,
                'last_visited': streak.last_visited.isoformat() if streak.last_visited else None
            }
        }, status=200)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET"])
def get_monthly_calendar(request):
    """Get calendar data for specified month with visit marks"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        # Get year and month from query params, default to current
        year = int(request.GET.get('year', timezone.now().year))
        month = int(request.GET.get('month', timezone.now().month))
        
        # Get all visits for the month
        visits = DailyVisit.objects.filter(
            user=user,
            date__year=year,
            date__month=month
        ).values_list('date', flat=True)
        
        visited_dates = set(v.day for v in visits)
        
        # Build calendar
        cal = calendar.monthcalendar(year, month)
        
        # Create calendar grid with visit info
        calendar_data = []
        weekday_names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
        
        for week in cal:
            week_data = []
            for day in week:
                if day == 0:
                    week_data.append({'day': 0, 'visited': False})
                else:
                    date_obj = timezone.datetime(year, month, day).date()
                    week_data.append({
                        'day': day,
                        'visited': day in visited_dates,
                        'date': date_obj.isoformat()
                    })
            calendar_data.append(week_data)
        
        return JsonResponse({
            'year': year,
            'month': month,
            'month_name': calendar.month_name[month],
            'weekdays': weekday_names,
            'calendar': calendar_data,
            'total_visited_this_month': len(visited_dates)
        }, status=200)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET"])
def get_year_overview(request):
    """Get yearly streak overview (like GitHub)"""
    user = get_user_from_request(request)
    if not user:
        return JsonResponse({'error': 'Authentication required'}, status=401)
    
    try:
        year = int(request.GET.get('year', timezone.now().year))
        
        # Get all visits for the year
        visits = DailyVisit.objects.filter(
            user=user,
            date__year=year
        ).values_list('date', flat=True)
        
        # Group by month
        monthly_data = {}
        for month in range(1, 13):
            visits_in_month = sum(1 for v in visits if v.month == month)
            monthly_data[str(month)] = visits_in_month
        
        # Build week-by-week data for the year
        year_start = timezone.datetime(year, 1, 1).date()
        year_end = timezone.datetime(year, 12, 31).date()
        
        weeks = []
        current_date = year_start
        while current_date <= year_end:
            week_num = current_date.isocalendar()[1]
            week_start = current_date - timedelta(days=current_date.weekday())
            
            week_data = []
            for i in range(7):
                check_date = week_start + timedelta(days=i)
                if check_date.year == year:
                    is_visited = any(v.date() == check_date for v in visits) if visits else False
                    week_data.append({
                        'date': check_date.isoformat(),
                        'visited': is_visited,
                        'day': check_date.day,
                        'month': check_date.month
                    })
            
            weeks.append({
                'week': week_num,
                'days': week_data
            })
            current_date = week_start + timedelta(days=7)
        
        return JsonResponse({
            'year': year,
            'total_visits': len(visits),
            'monthly_breakdown': monthly_data,
            'weekly_data': weeks
        }, status=200)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET"])
def get_all_users_leaderboard(request):
    """Get top users by streak (leaderboard)"""
    try:
        limit = int(request.GET.get('limit', 50))
        
        top_users = UserStreak.objects.select_related('user').order_by(
            '-current_streak', '-longest_streak'
        )[:limit]
        
        leaderboard = []
        for i, streak in enumerate(top_users, 1):
            leaderboard.append({
                'rank': i,
                'username': streak.user.username,
                'user_id': streak.user.id,
                'current_streak': streak.current_streak,
                'longest_streak': streak.longest_streak,
                'total_days': streak.total_days,
                'last_visited': streak.last_visited.isoformat() if streak.last_visited else None
            })
        
        return JsonResponse({
            'leaderboard': leaderboard,
            'total_ranked': len(leaderboard)
        }, status=200)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
