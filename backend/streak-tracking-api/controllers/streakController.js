/**
 * Streak Controller
 * Handles streak tracking business logic and API operations
 */

const Streak = require('../models/Streak');

// ============================================================================
// MARK ACTIVITY / CHECK-IN
// ============================================================================

/**
 * Mark activity for a user on a specific date
 * POST /api/streak/:userId/mark-activity
 */
exports.markActivity = async (req, res) => {
  try {
    const { userId } = req.params;
    const { date, activityType, details } = req.body;

    // Get or create streak record
    let streak = await Streak.getOrCreateStreak(userId);

    // Add activity to streak
    const result = await streak.addActivity(date);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message,
        currentStreak: streak.currentStreak
      });
    }

    return res.status(200).json({
      success: true,
      message: result.message,
      data: {
        userId,
        currentStreak: result.streak,
        maxStreak: result.maxStreak,
        totalDaysCompleted: result.totalDays,
        streakChanged: true
      }
    });
  } catch (error) {
    console.error('Mark activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking activity',
      error: error.message
    });
  }
};

/**
 * Quick check-in for today
 * POST /api/streak/:userId/check-in
 */
exports.checkIn = async (req, res) => {
  try {
    const { userId } = req.params;
    const { activityType, description } = req.body;

    let streak = await Streak.getOrCreateStreak(userId);

    // Mark activity for today
    const result = await streak.addActivity();

    return res.status(200).json({
      success: true,
      message: result.message,
      data: {
        userId,
        date: new Date().toISOString().split('T')[0],
        currentStreak: result.streak,
        maxStreak: result.maxStreak,
        totalDaysCompleted: result.totalDays
      }
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking in',
      error: error.message
    });
  }
};

/**
 * Remove activity for a specific date
 * DELETE /api/streak/:userId/activity
 */
exports.deleteActivity = async (req, res) => {
  try {
    const { userId } = req.params;
    const { date } = req.body;

    const streak = await Streak.findOne({ userId, isActive: true });

    if (!streak) {
      return res.status(404).json({
        success: false,
        message: 'Streak record not found'
      });
    }

    const dateStr = new Date(date).toISOString().split('T')[0];

    // Remove from activity dates
    const index = streak.activityDates.indexOf(dateStr);
    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: `No activity found for date ${dateStr}`
      });
    }

    streak.activityDates.splice(index, 1);

    // Recalculate streak
    const recalculated = await streak.recalculateStreak();

    return res.status(200).json({
      success: true,
      message: 'Activity removed successfully',
      data: recalculated
    });
  } catch (error) {
    console.error('Delete activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting activity',
      error: error.message
    });
  }
};

// ============================================================================
// STREAK STATISTICS
// ============================================================================

/**
 * Get complete streak statistics for a user
 * GET /api/streak/:userId/stats
 */
exports.getStreakStats = async (req, res) => {
  try {
    const { userId } = req.params;

    const streak = await Streak.findOne({ userId, isActive: true });

    if (!streak) {
      return res.status(404).json({
        success: false,
        message: 'Streak record not found for this user'
      });
    }

    const summary = streak.getStreakSummary();

    return res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Get streak stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching streak statistics',
      error: error.message
    });
  }
};

/**
 * Get current streak only
 * GET /api/streak/:userId/current-streak
 */
exports.getCurrentStreak = async (req, res) => {
  try {
    const { userId } = req.params;

    const streak = await Streak.findOne(
      { userId, isActive: true },
      { currentStreak: 1, lastActivityDate: 1, maxStreak: 1, totalDaysCompleted: 1 }
    );

    if (!streak) {
      return res.status(404).json({
        success: false,
        message: 'Streak record not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        currentStreak: streak.currentStreak,
        maxStreak: streak.maxStreak,
        totalDaysCompleted: streak.totalDaysCompleted,
        lastActivityDate: streak.lastActivityDate,
        daysUntilBreak: streak.daysUntilBreak
      }
    });
  } catch (error) {
    console.error('Get current streak error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching current streak',
      error: error.message
    });
  }
};

/**
 * Get last activity date for user
 * GET /api/streak/:userId/last-activity
 */
exports.getLastActivity = async (req, res) => {
  try {
    const { userId } = req.params;

    const streak = await Streak.findOne(
      { userId, isActive: true },
      { lastActivityDate: 1, activityDates: 1 }
    );

    if (!streak) {
      return res.status(404).json({
        success: false,
        message: 'Streak record not found'
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString().split('T')[0];

    const hasActivityToday = streak.activityDates.includes(todayStr);

    return res.status(200).json({
      success: true,
      data: {
        lastActivityDate: streak.lastActivityDate,
        lastActivityDateString: streak.lastActivityDate 
          ? new Date(streak.lastActivityDate).toISOString().split('T')[0]
          : null,
        hasActivityToday,
        totalActivities: streak.activityDates.length
      }
    });
  } catch (error) {
    console.error('Get last activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching last activity',
      error: error.message
    });
  }
};

// ============================================================================
// CALENDAR DATA
// ============================================================================

/**
 * Get monthly calendar data
 * GET /api/streak/:userId/calendar/month?year=2026&month=1
 */
exports.getMonthlyCalendar = async (req, res) => {
  try {
    const { userId } = req.params;
    const { year, month } = req.query;

    const streak = await Streak.findOne({ userId, isActive: true });

    if (!streak) {
      return res.status(404).json({
        success: false,
        message: 'Streak record not found'
      });
    }

    const monthCalendar = streak.getMonthlyCalendar(parseInt(year), parseInt(month));

    return res.status(200).json({
      success: true,
      data: monthCalendar
    });
  } catch (error) {
    console.error('Get monthly calendar error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching monthly calendar',
      error: error.message
    });
  }
};

/**
 * Get full year calendar data (all 12 months)
 * GET /api/streak/:userId/calendar/year?year=2026
 */
exports.getYearCalendar = async (req, res) => {
  try {
    const { userId } = req.params;
    const { year } = req.query;

    const streak = await Streak.findOne({ userId, isActive: true });

    if (!streak) {
      return res.status(404).json({
        success: false,
        message: 'Streak record not found'
      });
    }

    const yearCalendar = streak.getYearCalendar(parseInt(year));

    return res.status(200).json({
      success: true,
      data: yearCalendar
    });
  } catch (error) {
    console.error('Get year calendar error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching year calendar',
      error: error.message
    });
  }
};

/**
 * Check if user has activity on specific date
 * GET /api/streak/:userId/has-activity?date=2026-02-18
 */
exports.hasActivity = async (req, res) => {
  try {
    const { userId } = req.params;
    const { date } = req.query;

    const streak = await Streak.findOne({ userId, isActive: true });

    if (!streak) {
      return res.status(404).json({
        success: false,
        message: 'Streak record not found'
      });
    }

    const hasActivityOnDate = streak.hasActivityOn(date);

    return res.status(200).json({
      success: true,
      data: {
        date,
        hasActivity: hasActivityOnDate
      }
    });
  } catch (error) {
    console.error('Check activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking activity',
      error: error.message
    });
  }
};

/**
 * Get activity dates for a date range
 * GET /api/streak/:userId/activity-range?startDate=2026-01-01&endDate=2026-12-31
 */
exports.getActivityRange = async (req, res) => {
  try {
    const { userId } = req.params;
    const { startDate, endDate } = req.query;

    const streak = await Streak.findOne({ userId, isActive: true });

    if (!streak) {
      return res.status(404).json({
        success: false,
        message: 'Streak record not found'
      });
    }

    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate);

    const activitiesInRange = streak.activityDates.filter(date => {
      const dateObj = new Date(date);
      return dateObj >= startDateObj && dateObj <= endDateObj;
    });

    return res.status(200).json({
      success: true,
      data: {
        startDate,
        endDate,
        activitiesCount: activitiesInRange.length,
        activities: activitiesInRange.sort()
      }
    });
  } catch (error) {
    console.error('Get activity range error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching activity range',
      error: error.message
    });
  }
};

// ============================================================================
// BULK OPERATIONS
// ============================================================================

/**
 * Bulk import activity dates
 * POST /api/streak/:userId/bulk-import
 */
exports.bulkImportDates = async (req, res) => {
  try {
    const { userId } = req.params;
    const { dates } = req.body;

    let streak = await Streak.getOrCreateStreak(userId);

    let successCount = 0;
    let failureCount = 0;

    for (const date of dates) {
      try {
        const result = await streak.addActivity(date);
        if (result.success) {
          successCount++;
        } else {
          failureCount++;
        }
      } catch (err) {
        failureCount++;
      }
    }

    // Final recalculation after all imports
    await streak.recalculateStreak();

    return res.status(200).json({
      success: true,
      message: `Bulk import completed`,
      data: {
        totalAttempted: dates.length,
        successCount,
        failureCount,
        currentStreak: streak.currentStreak,
        maxStreak: streak.maxStreak,
        totalDaysCompleted: streak.totalDaysCompleted
      }
    });
  } catch (error) {
    console.error('Bulk import error:', error);
    res.status(500).json({
      success: false,
      message: 'Error during bulk import',
      error: error.message
    });
  }
};

// ============================================================================
// LEADERBOARD & ANALYTICS
// ============================================================================

/**
 * Get leaderboard (top streakers)
 * GET /api/streak/leaderboard?limit=10&page=1
 */
exports.getLeaderboard = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const page = parseInt(req.query.page) || 1;
    const skip = (page - 1) * limit;

    const leaderboard = await Streak.find({ isActive: true })
      .select('userId currentStreak maxStreak totalDaysCompleted lastActivityDate')
      .sort({ currentStreak: -1, maxStreak: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Streak.countDocuments({ isActive: true });

    return res.status(200).json({
      success: true,
      data: {
        leaderboard,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching leaderboard',
      error: error.message
    });
  }
};

/**
 * Get breaking streaks (users about to lose their streak)
 * GET /api/streak/breaking-streaks
 */
exports.getBreakingStreaks = async (req, res) => {
  try {
    const breakingStreaks = await Streak.getBreakingStreaks();

    return res.status(200).json({
      success: true,
      data: {
        count: breakingStreaks.length,
        streaks: breakingStreaks
      }
    });
  } catch (error) {
    console.error('Get breaking streaks error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching breaking streaks',
      error: error.message
    });
  }
};

// ============================================================================
// UTILITY ENDPOINTS
// ============================================================================

/**
 * Recalculate streak for user (in case of data issues)
 * POST /api/streak/:userId/recalculate
 */
exports.recalculateStreak = async (req, res) => {
  try {
    const { userId } = req.params;

    const streak = await Streak.findOne({ userId, isActive: true });

    if (!streak) {
      return res.status(404).json({
        success: false,
        message: 'Streak record not found'
      });
    }

    const recalculated = await streak.recalculateStreak();

    return res.status(200).json({
      success: true,
      message: 'Streak recalculated successfully',
      data: recalculated
    });
  } catch (error) {
    console.error('Recalculate streak error:', error);
    res.status(500).json({
      success: false,
      message: 'Error recalculating streak',
      error: error.message
    });
  }
};

/**
 * Health check endpoint
 * GET /api/streak/health
 */
exports.healthCheck = async (req, res) => {
  try {
    const count = await Streak.countDocuments();

    return res.status(200).json({
      success: true,
      message: 'Streak API is healthy',
      data: {
        status: 'OK',
        totalUsers: count,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Streak API health check failed',
      error: error.message
    });
  }
};
