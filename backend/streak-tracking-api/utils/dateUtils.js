/**
 * Utility Functions
 * Helper functions for streak calculations and date operations
 */

// ============================================================================
// DATE UTILITIES
// ============================================================================

/**
 * Get date string in YYYY-MM-DD format
 */
function getDateString(date = null) {
  const d = date ? new Date(date) : new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString().split('T')[0];
}

/**
 * Get today's date string
 */
function getTodayString() {
  return getDateString();
}

/**
 * Get yesterday's date string
 */
function getYesterdayString() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return getDateString(yesterday);
}

/**
 * Get date n days ago
 */
function getDateNDaysAgo(n) {
  const date = new Date();
  date.setDate(date.getDate() - n);
  return getDateString(date);
}

/**
 * Check if date is today
 */
function isToday(date) {
  return getDateString(date) === getTodayString();
}

/**
 * Check if date is yesterday
 */
function isYesterday(date) {
  return getDateString(date) === getYesterdayString();
}

/**
 * Get day difference between two dates (in days)
 */
function getDayDifference(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  d1.setHours(0, 0, 0, 0);
  d2.setHours(0, 0, 0, 0);
  
  const diffTime = Math.abs(d2 - d1);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Get date n days from now
 */
function getDateNDaysFromNow(n) {
  const date = new Date();
  date.setDate(date.getDate() + n);
  return getDateString(date);
}

/**
 * Check if date is in future
 */
function isFutureDate(date) {
  return new Date(date) > new Date();
}

/**
 * Check if date is in past
 */
function isPastDate(date) {
  return new Date(date) < new Date();
}

// ============================================================================
// STREAK CALCULATION UTILITIES
// ============================================================================

/**
 * Calculate streak from sorted date array
 */
function calculateStreakFromDates(sortedDates) {
  if (sortedDates.length === 0) {
    return { currentStreak: 0, maxStreak: 0, streakChains: [] };
  }

  let currentStreak = 0;
  let maxStreak = 0;
  let tempStreak = 1;
  const streakChains = [];
  let chainStart = new Date(sortedDates[0]);

  for (let i = 1; i < sortedDates.length; i++) {
    const currentDate = new Date(sortedDates[i]);
    const prevDate = new Date(sortedDates[i - 1]);

    const dayDiff = getDayDifference(prevDate, currentDate);

    if (dayDiff === 1) {
      tempStreak++;
    } else {
      // Streak broken
      streakChains.push({
        startDate: chainStart,
        endDate: new Date(sortedDates[i - 1]),
        length: tempStreak
      });

      if (tempStreak > maxStreak) {
        maxStreak = tempStreak;
      }

      tempStreak = 1;
      chainStart = currentDate;
    }
  }

  // Check final streak
  streakChains.push({
    startDate: chainStart,
    endDate: new Date(sortedDates[sortedDates.length - 1]),
    length: tempStreak
  });

  if (tempStreak > maxStreak) {
    maxStreak = tempStreak;
  }

  // Check if current streak is still active
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastDate = new Date(sortedDates[sortedDates.length - 1]);

  const dayDiff = getDayDifference(lastDate, today);
  currentStreak = dayDiff <= 1 ? tempStreak : 0;

  return {
    currentStreak,
    maxStreak,
    streakChains
  };
}

/**
 * Check if streak will break if no activity today
 */
function willStreakBreak(lastActivityDate) {
  if (!lastActivityDate) return false;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  
  return getDateString(lastActivityDate) !== getDateString(yesterday) &&
         getDateString(lastActivityDate) !== getTodayString();
}

/**
 * Get days until streak breaks (remaining today)
 */
function getDaysUntilStreakBreaks(lastActivityDate) {
  if (!lastActivityDate) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const lastDate = new Date(lastActivityDate);
  lastDate.setHours(0, 0, 0, 0);

  const dayDiff = getDayDifference(lastDate, today);
  
  // If activity was today or yesterday, streak is still safe
  if (dayDiff <= 1) return 0;
  
  // Otherwise, streak is already broken
  return -1;
}

// ============================================================================
// CALENDAR UTILITIES
// ============================================================================

/**
 * Get days in month
 */
function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

/**
 * Get first day of month (0 = Sunday)
 */
function getFirstDayOfMonth(year, month) {
  return new Date(year, month - 1, 1).getDay();
}

/**
 * Get all dates in a month
 */
function getMonthDates(year, month) {
  const daysInMonth = getDaysInMonth(year, month);
  const dates = [];

  for (let day = 1; day <= daysInMonth; day++) {
    dates.push(getDateString(new Date(year, month - 1, day)));
  }

  return dates;
}

/**
 * Get all dates in a year
 */
function getYearDates(year) {
  const dates = [];

  for (let month = 1; month <= 12; month++) {
    dates.push(...getMonthDates(year, month));
  }

  return dates;
}

/**
 * Create calendar grid for month
 */
function createMonthCalendarGrid(year, month, activeDates = []) {
  const firstDay = getFirstDayOfMonth(year, month);
  const daysInMonth = getDaysInMonth(year, month);
  
  const grid = [];
  const week = new Array(7).fill(null);

  // Add empty cells before month starts
  for (let i = 0; i < firstDay; i++) {
    week[i] = null;
  }

  // Add days of month
  for (let day = 1; day <= daysInMonth; day++) {
    const dayOfWeek = (firstDay + day - 1) % 7;
    const dateStr = getDateString(new Date(year, month - 1, day));
    const isActive = activeDates.includes(dateStr);

    week[dayOfWeek] = {
      day,
      dateStr,
      isActive,
      isPast: isPastDate(dateStr),
      isToday: isToday(dateStr),
      isFuture: isFutureDate(dateStr)
    };

    if (dayOfWeek === 6 || day === daysInMonth) {
      grid.push([...week]);
      week.fill(null);
    }
  }

  return grid;
}

/**
 * Get month name
 */
function getMonthName(month) {
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return monthNames[month - 1];
}

/**
 * Get shortened month name
 */
function getShortMonthName(month) {
  const shortNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  return shortNames[month - 1];
}

/**
 * Get day name
 */
function getDayName(day) {
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return dayNames[day];
}

/**
 * Check if year is leap year
 */
function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

// ============================================================================
// STATISTICS UTILITIES
// ============================================================================

/**
 * Calculate consistency percentage
 */
function calculateConsistency(totalDays, year = new Date().getFullYear()) {
  const maxDaysInYear = isLeapYear(year) ? 366 : 365;
  return Math.round((totalDays / maxDaysInYear) * 100);
}

/**
 * Calculate average streak
 */
function calculateAverageStreak(streakChains) {
  if (streakChains.length === 0) return 0;

  const total = streakChains.reduce((sum, chain) => sum + chain.length, 0);
  return Math.round(total / streakChains.length);
}

/**
 * Get streak statistics summary
 */
function getStreakSummary(currentStreak, maxStreak, totalDays, streakChains) {
  return {
    currentStreak,
    maxStreak,
    totalDays,
    averageStreak: calculateAverageStreak(streakChains),
    longestBreak: calculateLongestBreak(streakChains),
    consistency: calculateConsistency(totalDays)
  };
}

/**
 * Calculate longest break between streaks
 */
function calculateLongestBreak(streakChains) {
  if (streakChains.length < 2) return 0;

  let longestBreak = 0;

  for (let i = 0; i < streakChains.length - 1; i++) {
    const current = streakChains[i];
    const next = streakChains[i + 1];

    const breakLength = getDayDifference(current.endDate, next.startDate) - 1;
    if (breakLength > longestBreak) {
      longestBreak = breakLength;
    }
  }

  return longestBreak;
}

// ============================================================================
// VALIDATION UTILITIES
// ============================================================================

/**
 * Validate date format (YYYY-MM-DD)
 */
function isValidDateFormat(dateStr) {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) return false;

  const date = new Date(dateStr);
  return !isNaN(date.getTime());
}

/**
 * Validate date array
 */
function validateDateArray(dates) {
  if (!Array.isArray(dates)) {
    return { valid: false, error: 'Must be an array' };
  }

  for (const date of dates) {
    if (!isValidDateFormat(date)) {
      return { valid: false, error: `Invalid date format: ${date}` };
    }
  }

  return { valid: true };
}

/**
 * Validate year
 */
function isValidYear(year) {
  return year >= 2000 && year <= 2099;
}

/**
 * Validate month
 */
function isValidMonth(month) {
  return month >= 1 && month <= 12;
}

// ============================================================================
// EXPORT UTILITIES
// ============================================================================

module.exports = {
  // Date utilities
  getDateString,
  getTodayString,
  getYesterdayString,
  getDateNDaysAgo,
  isToday,
  isYesterday,
  getDayDifference,
  getDateNDaysFromNow,
  isFutureDate,
  isPastDate,

  // Streak calculations
  calculateStreakFromDates,
  willStreakBreak,
  getDaysUntilStreakBreaks,

  // Calendar utilities
  getDaysInMonth,
  getFirstDayOfMonth,
  getMonthDates,
  getYearDates,
  createMonthCalendarGrid,
  getMonthName,
  getShortMonthName,
  getDayName,
  isLeapYear,

  // Statistics
  calculateConsistency,
  calculateAverageStreak,
  getStreakSummary,
  calculateLongestBreak,

  // Validation
  isValidDateFormat,
  validateDateArray,
  isValidYear,
  isValidMonth
};
