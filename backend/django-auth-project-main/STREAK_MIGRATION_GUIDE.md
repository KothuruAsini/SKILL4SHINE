"""
Django migration file for Streak tracking models
Run: python manage.py makemigrations
     python manage.py migrate
"""

# To create this migration automatically, run:
# python manage.py makemigrations auth_app --name add_streak_models

# Migration will include:
# - DailyVisit model with unique_together (user, date)
# - UserStreak model with OneToOne relation to CustomUser
# - Database indexes for efficient queries
