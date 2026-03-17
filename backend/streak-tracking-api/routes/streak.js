/**
 * Streak Routes
 * Define all streak tracking API endpoints
 */

const express = require('express');
const router = express.Router();
const streakController = require('../controllers/streakController');
const validation = require('../middleware/validation');

// ============================================================================
// ACTIVITY TRACKING ROUTES
// ============================================================================

/**
 * POST /api/streak/:userId/mark-activity
 * Mark activity for a user on a specific date
 */
router.post(
  '/:userId/mark-activity',
  validation.validateMarkActivity,
  streakController.markActivity
);

/**
 * POST /api/streak/:userId/check-in
 * Quick check-in for today
 */
router.post(
  '/:userId/check-in',
  validation.validateCheckIn,
  streakController.checkIn
);

/**
 * DELETE /api/streak/:userId/activity
 * Remove activity for a specific date
 */
router.delete(
  '/:userId/activity',
  validation.validateDeleteActivity,
  streakController.deleteActivity
);

// ============================================================================
// STREAK STATISTICS ROUTES
// ============================================================================

/**
 * GET /api/streak/:userId/stats
 * Get complete streak statistics
 */
router.get(
  '/:userId/stats',
  validation.validateGetStreakStats,
  streakController.getStreakStats
);

/**
 * GET /api/streak/:userId/current-streak
 * Get current streak only
 */
router.get(
  '/:userId/current-streak',
  validation.validateGetStreakStats,
  streakController.getCurrentStreak
);

/**
 * GET /api/streak/:userId/last-activity
 * Get last activity information
 */
router.get(
  '/:userId/last-activity',
  validation.validateGetStreakStats,
  streakController.getLastActivity
);

// ============================================================================
// CALENDAR ROUTES
// ============================================================================

/**
 * GET /api/streak/:userId/calendar/month?year=2026&month=1
 * Get monthly calendar data
 */
router.get(
  '/:userId/calendar/month',
  validation.validateGetMonthCalendar,
  streakController.getMonthlyCalendar
);

/**
 * GET /api/streak/:userId/calendar/year?year=2026
 * Get full year calendar (all 12 months)
 */
router.get(
  '/:userId/calendar/year',
  validation.validateGetYearCalendar,
  streakController.getYearCalendar
);

/**
 * GET /api/streak/:userId/has-activity?date=2026-02-18
 * Check if user has activity on specific date
 */
router.get(
  '/:userId/has-activity',
  validation.validateGetStreakStats,
  streakController.hasActivity
);

/**
 * GET /api/streak/:userId/activity-range?startDate=2026-01-01&endDate=2026-12-31
 * Get activities in a date range
 */
router.get(
  '/:userId/activity-range',
  validation.validateGetStreakStats,
  streakController.getActivityRange
);

// ============================================================================
// BULK OPERATIONS ROUTES
// ============================================================================

/**
 * POST /api/streak/:userId/bulk-import
 * Bulk import activity dates
 */
router.post(
  '/:userId/bulk-import',
  validation.validateBulkImport,
  streakController.bulkImportDates
);

// ============================================================================
// LEADERBOARD & ANALYTICS ROUTES
// ============================================================================

/**
 * GET /api/streak/leaderboard?limit=10&page=1
 * Get leaderboard (top streakers)
 * Note: This route should be before /:userId routes to prevent conflicts
 */
router.get(
  '/leaderboard',
  validation.validateGetLeaderboard,
  streakController.getLeaderboard
);

/**
 * GET /api/streak/breaking-streaks
 * Get users with breaking streaks
 */
router.get(
  '/breaking-streaks',
  streakController.getBreakingStreaks
);

// ============================================================================
// UTILITY ROUTES
// ============================================================================

/**
 * POST /api/streak/:userId/recalculate
 * Recalculate streak (for data integrity)
 */
router.post(
  '/:userId/recalculate',
  validation.validateGetStreakStats,
  streakController.recalculateStreak
);

/**
 * GET /api/streak/health
 * Health check endpoint
 */
router.get('/health', streakController.healthCheck);

module.exports = router;
