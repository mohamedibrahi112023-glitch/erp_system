/**
 * Security Middleware
 * Helmet, rate limiting, input sanitization, XSS protection
 */

import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import xss from 'xss';
import { productionConfig } from './production.js';

/**
 * Helmet middleware - Security headers
 */
export const securityHeaders = helmet(productionConfig.security.helmet);

/**
 * General rate limiter
 */
export const generalLimiter = rateLimit({
  windowMs: productionConfig.security.rateLimit.windowMs,
  max: productionConfig.security.rateLimit.max,
  message: productionConfig.security.rateLimit.message,
  standardHeaders: productionConfig.security.rateLimit.standardHeaders,
  legacyHeaders: productionConfig.security.rateLimit.legacyHeaders,
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === '/health' || req.path === '/api/health';
  },
});

/**
 * Auth-specific rate limiter (stricter)
 */
export const authLimiter = rateLimit({
  windowMs: productionConfig.security.authRateLimit.windowMs,
  max: productionConfig.security.authRateLimit.max,
  message: 'Too many login attempts. Please try again later.',
  skipSuccessfulRequests: true,
  skipFailedRequests: false,
});

/**
 * Input sanitization middleware
 */
export const sanitizeInput = (req, res, next) => {
  // Sanitize request body
  if (req.body && typeof req.body === 'object') {
    req.body = JSON.parse(xss(JSON.stringify(req.body)));
  }

  // Sanitize query parameters
  if (req.query && typeof req.query === 'object') {
    req.query = JSON.parse(xss(JSON.stringify(req.query)));
  }

  // Sanitize URL parameters
  if (req.params && typeof req.params === 'object') {
    req.params = JSON.parse(xss(JSON.stringify(req.params)));
  }

  next();
};

/**
 * Security headers middleware
 */
export const securityMiddleware = [
  securityHeaders,
  sanitizeInput,
  generalLimiter,
];

export default {
  securityHeaders,
  generalLimiter,
  authLimiter,
  sanitizeInput,
  securityMiddleware,
};
