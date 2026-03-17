/**
 * Validation Middleware
 * Handles input validation for streak tracking APIs
 */

const { query, body, param, validationResult } = require('express-validator');

// ============================================================================
// VALIDATION MIDDLEWARE HANDLERS
// ============================================================================

/**
 * Validate MongoDB ObjectId format
 */
const validateObjectId = (fieldName) => {
  return param(fieldName).isMongoId().withMessage(`Invalid ${fieldName} format`);
};

/**
 * Handle validation errors
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  
  next();
};

// ============================================================================
// ACTIVITY TRACKING VALIDATION
// ============================================================================

exports.validateMarkActivity = [
  param('userId').isMongoId().withMessage('Invalid user ID format'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format. Use ISO 8601 format (YYYY-MM-DD)'),
  body('activityType')
    .optional()
    .isIn(['interview', 'course', 'practice', 'coding', 'other'])
    .withMessage('Invalid activity type'),
  body('details')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Details must be a string with max 500 characters'),
  handleValidationErrors
];

/**
 * Validate get streak stats request
 */
exports.validateGetStreakStats = [
  param('userId').isMongoId().withMessage('Invalid user ID format'),
  handleValidationErrors
];

/**
 * Validate calendar month request
 */
exports.validateGetMonthCalendar = [
  param('userId').isMongoId().withMessage('Invalid user ID format'),
  query('year')
    .isInt({ min: 2020, max: 2030 })
    .withMessage('Invalid year. Must be between 2020 and 2030'),
  query('month')
    .isInt({ min: 1, max: 12 })
    .withMessage('Invalid month. Must be between 1 and 12'),
  handleValidationErrors
];

/**
 * Validate calendar year request
 */
exports.validateGetYearCalendar = [
  param('userId').isMongoId().withMessage('Invalid user ID format'),
  query('year')
    .isInt({ min: 2020, max: 2030 })
    .withMessage('Invalid year. Must be between 2020 and 2030'),
  handleValidationErrors
];

/**
 * Validate bulk activity import
 */
exports.validateBulkImport = [
  param('userId').isMongoId().withMessage('Invalid user ID format'),
  body('dates')
    .isArray({ min: 1, max: 1000 })
    .withMessage('Dates must be a non-empty array with max 1000 items'),
  body('dates.*')
    .isISO8601()
    .withMessage('Each date must be in ISO 8601 format (YYYY-MM-DD)'),
  handleValidationErrors
];

/**
 * Validate leaderboard query
 */
exports.validateGetLeaderboard = [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  handleValidationErrors
];

/**
 * Validate check in request
 */
exports.validateCheckIn = [
  param('userId').isMongoId().withMessage('Invalid user ID format'),
  body('activityType')
    .optional()
    .isIn(['interview', 'course', 'practice', 'coding', 'other'])
    .withMessage('Invalid activity type'),
  body('description')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must be a string with max 500 characters'),
  handleValidationErrors
];

/**
 * Validate delete activity request
 */
exports.validateDeleteActivity = [
  param('userId').isMongoId().withMessage('Invalid user ID format'),
  body('date')
    .isISO8601()
    .withMessage('Invalid date format. Use ISO 8601 format (YYYY-MM-DD)'),
  handleValidationErrors
];

/**
 * Validate multiple dates for streak calculation
 */
const validateDateArray = (dates) => {
  if (!Array.isArray(dates)) {
    return { valid: false, error: 'Must be an array' };
  }
  
  for (const date of dates) {
    if (!date || typeof date !== 'string') {
      return { valid: false, error: 'All dates must be strings' };
    }
    
    // Check ISO 8601 format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return { valid: false, error: `Invalid date format: ${date}` };
    }
    
    // Validate date is real
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) {
      return { valid: false, error: `Invalid date value: ${date}` };
    }
  }
  
  return { valid: true };
};

// ============================================================================
// CUSTOM VALIDATORS
// ============================================================================

/**
 * Validate date is not in future
 */
const isNotFutureDate = (value) => {
  const inputDate = new Date(value);
  inputDate.setHours(0, 0, 0, 0);
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (inputDate > today) {
    throw new Error('Date cannot be in the future');
  }
  
  return true;
};

/**
 * Validate date is within reasonable range (not too old)
 */
const isReasonableDate = (value) => {
  const inputDate = new Date(value);
  const twoYearsAgo = new Date();
  twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);
  
  if (inputDate < twoYearsAgo) {
    throw new Error('Date is too old (more than 2 years in the past)');
  }
  
  return true;
};

// Export validators
exports.validateDateArray = validateDateArray;
exports.isNotFutureDate = isNotFutureDate;
exports.isReasonableDate = isReasonableDate;
exports.handleValidationErrors = handleValidationErrors;
