/**
 * Streak Model - MongoDB Schema
 * Stores user streak tracking data with daily activity history
 */

const mongoose = require('mongoose');

const StreakSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true
    },
    
    // Current streak counter - increments on consecutive days
    currentStreak: {
      type: Number,
      default: 0,
      min: [0, 'Current streak cannot be negative']
    },

    // Maximum streak achieved - never decreases
    maxStreak: {
      type: Number,
      default: 0,
      min: [0, 'Max streak cannot be negative']
    },

    // Total number of days completed
    totalDaysCompleted: {
      type: Number,
      default: 0,
      min: [0, 'Total days cannot be negative']
    },

    // Last date activity was recorded
    lastActivityDate: {
      type: Date,
      default: null
    },

    // Array of all activity dates (ISO format strings for efficient querying)
    activityDates: {
      type: [String], // Format: 'YYYY-MM-DD'
      default: [],
      index: true
    },

    // Year-wise activity maps for quick monthly lookups
    yearData: {
      year: Number,
      months: {
        type: Map,
        of: [String], // Month (1-12) -> array of days (1-31)
      }
    },

    // Activity streak chain - stores consecutive day ranges
    streakChains: {
      type: [{
        startDate: Date,
        endDate: Date,
        length: Number
      }],
      default: []
    },

    // Statistics for current year
    currentYearStats: {
      year: {
        type: Number,
        default: new Date().getFullYear()
      },
      daysActive: {
        type: Number,
        default: 0
      },
      consistency: {
        type: Number, // Percentage: 0-100
        default: 0
      },
      lastResetDate: Date
    },

    // Metadata
    isActive: {
      type: Boolean,
      default: true
    },

    notes: String,

    // Timestamps
    createdAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    collection: 'streaks'
  }
);

// ============================================================================
// INDEXES FOR OPTIMIZATION
// ============================================================================

// Composite index for fast user streak lookups
StreakSchema.index({ userId: 1, isActive: 1 });

// Index for finding recent activities
StreakSchema.index({ lastActivityDate: -1 });

// Index for activity date searches
StreakSchema.index({ 'activityDates': 1 });

// Text index for searching notes
StreakSchema.index({ notes: 'text' });

// ============================================================================
// VIRTUALS
// ============================================================================

// Calculate days until streak breaks (days remaining today)
StreakSchema.virtual('daysUntilBreak').get(function () {
  if (!this.lastActivityDate) return 0;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const lastDate = new Date(this.lastActivityDate);
  lastDate.setHours(0, 0, 0, 0);
  
  const diffTime = today - lastDate;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays <= 1 ? 0 : diffDays - 1;
});

// Calculate consistency percentage
StreakSchema.virtual('consistencyPercentage').get(function () {
  const year = this.currentYearStats?.year || new Date().getFullYear();
  const maxDaysInYear = 365; // Could use 366 for leap years
  
  return Math.round(((this.activityDates?.length || 0) / maxDaysInYear) * 100);
});

// ============================================================================
// METHODS
// ============================================================================

/**
 * Add activity for today or specified date
 */
StreakSchema.methods.addActivity = async function (activityDate = null) {
  const dateToAdd = activityDate ? new Date(activityDate) : new Date();
  dateToAdd.setHours(0, 0, 0, 0);
  
  const dateStr = dateToAdd.toISOString().split('T')[0]; // Format: YYYY-MM-DD
  
  // Check if already recorded for this date
  if (this.activityDates.includes(dateStr)) {
    return {
      success: false,
      message: 'Activity already recorded for this date',
      streak: this.currentStreak
    };
  }
  
  // Check if streak should continue or reset
  const yesterday = new Date(dateToAdd);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  const hasYesterdayActivity = this.activityDates.includes(yesterdayStr);
  const isFirstActivity = this.activityDates.length === 0;
  
  // Update current streak
  if (isFirstActivity || hasYesterdayActivity) {
    this.currentStreak += 1;
  } else {
    // Streak broken - reset
    this.currentStreak = 1;
  }
  
  // Update max streak
  if (this.currentStreak > this.maxStreak) {
    this.maxStreak = this.currentStreak;
  }
  
  // Add date
  this.activityDates.push(dateStr);
  this.totalDaysCompleted = this.activityDates.length;
  this.lastActivityDate = dateToAdd;
  
  // Update year stats
  this.currentYearStats.daysActive = this.activityDates.filter(d => 
    d.startsWith(this.currentYearStats.year.toString())
  ).length;
  this.currentYearStats.consistency = this.consistencyPercentage;
  
  await this.save();
  
  return {
    success: true,
    message: 'Activity recorded successfully',
    streak: this.currentStreak,
    maxStreak: this.maxStreak,
    totalDays: this.totalDaysCompleted
  };
};

/**
 * Calculate streak based on activity history (used for reset/recalculation)
 */
StreakSchema.methods.recalculateStreak = async function () {
  if (this.activityDates.length === 0) {
    this.currentStreak = 0;
    this.maxStreak = 0;
    this.totalDaysCompleted = 0;
    await this.save();
    return { currentStreak: 0, maxStreak: 0, totalDays: 0 };
  }
  
  // Sort dates in ascending order
  const sortedDates = [...this.activityDates].sort();
  
  let currentStreak = 0;
  let maxStreak = 0;
  let tempStreak = 1;
  
  for (let i = 0; i < sortedDates.length; i++) {
    if (i === 0) {
      tempStreak = 1;
      continue;
    }
    
    const currentDate = new Date(sortedDates[i]);
    const prevDate = new Date(sortedDates[i - 1]);
    
    const dayDiff = Math.floor((currentDate - prevDate) / (1000 * 60 * 60 * 24));
    
    if (dayDiff === 1) {
      // Consecutive day
      tempStreak++;
    } else {
      // Streak broken
      if (tempStreak > maxStreak) {
        maxStreak = tempStreak;
      }
      tempStreak = 1;
    }
  }
  
  // Check final streak
  if (tempStreak > maxStreak) {
    maxStreak = tempStreak;
  }
  
  // Check if current streak is still active
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const lastDate = new Date(sortedDates[sortedDates.length - 1]);
  const dayDiff = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));
  
  currentStreak = (dayDiff <= 1) ? tempStreak : 0;
  
  this.currentStreak = currentStreak;
  this.maxStreak = maxStreak;
  this.totalDaysCompleted = this.activityDates.length;
  
  await this.save();
  
  return {
    currentStreak: this.currentStreak,
    maxStreak: this.maxStreak,
    totalDays: this.totalDaysCompleted
  };
};

/**
 * Get activity calendar for specific month
 */
StreakSchema.methods.getMonthlyCalendar = function (year, month) {
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  
  const monthDays = this.activityDates
    .filter(date => date.startsWith(prefix))
    .map(date => parseInt(date.split('-')[2]));
  
  return {
    year,
    month,
    totalDaysInMonth: new Date(year, month, 0).getDate(),
    activeDays: monthDays.sort((a, b) => a - b),
    activityCount: monthDays.length
  };
};

/**
 * Get full year calendar (all 12 months)
 */
StreakSchema.methods.getYearCalendar = function (year) {
  const yearCalendar = {};
  
  for (let month = 1; month <= 12; month++) {
    yearCalendar[month] = this.getMonthlyCalendar(year, month);
  }
  
  return {
    year,
    months: yearCalendar,
    totalDaysActive: this.activityDates.filter(d => d.startsWith(year.toString())).length
  };
};

/**
 * Check if activity exists for a specific date
 */
StreakSchema.methods.hasActivityOn = function (date) {
  const dateStr = new Date(date).toISOString().split('T')[0];
  return this.activityDates.includes(dateStr);
};

/**
 * Get streak summary
 */
StreakSchema.methods.getStreakSummary = function () {
  return {
    userId: this.userId,
    currentStreak: this.currentStreak,
    maxStreak: this.maxStreak,
    totalDaysCompleted: this.totalDaysCompleted,
    lastActivityDate: this.lastActivityDate,
    daysUntilBreak: this.daysUntilBreak,
    consistencyPercentage: this.consistencyPercentage,
    currentYearStats: this.currentYearStats,
    isActive: this.isActive
  };
};

// ============================================================================
// STATICS
// ============================================================================

/**
 * Get or create streak record for user
 */
StreakSchema.statics.getOrCreateStreak = async function (userId) {
  let streak = await this.findOne({ userId, isActive: true });
  
  if (!streak) {
    streak = new this({
      userId,
      currentYearStats: {
        year: new Date().getFullYear()
      }
    });
    await streak.save();
  }
  
  return streak;
};

/**
 * Get top streakers (leaderboard)
 */
StreakSchema.statics.getLeaderboard = async function (limit = 10) {
  return await this.find({ isActive: true })
    .select('userId currentStreak maxStreak totalDaysCompleted lastActivityDate')
    .sort({ currentStreak: -1, maxStreak: -1 })
    .limit(limit)
    .lean();
};

/**
 * Get users with breaking streaks (inactive for 1 day)
 */
StreakSchema.statics.getBreakingStreaks = async function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  return await this.find({
    isActive: true,
    currentStreak: { $gt: 0 },
    lastActivityDate: { $lt: yesterday }
  }).select('userId currentStreak lastActivityDate').lean();
};

// ============================================================================
// MIDDLEWARE
// ============================================================================

StreakSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

// Update consistency when saving
StreakSchema.pre('save', function (next) {
  this.currentYearStats.consistency = this.consistencyPercentage;
  next();
});

module.exports = mongoose.model('Streak', StreakSchema);
