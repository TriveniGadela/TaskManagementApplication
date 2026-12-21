/**
 * auth.middleware.ts
 * Express middleware for JWT authentication and role-based access control (RBAC).
 * 
 * - authenticate: Verifies JWT token from Authorization header and attaches user to request
 * - authorize: Checks if authenticated user has one of the allowed roles
 */

import { NextFunction, Response } from 'express';
import { User } from '../models/User';
import { AuthRequest, UserRole } from '../types';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { verifyToken } from '../utils/jwt';

/**
 * authenticate middleware
 * - Reads Bearer token from Authorization header
 * - Verifies JWT signature and expiry
 * - Fetches user from DB and checks account is active
 * - Attaches user data to req.user for use in route handlers
 */
export const authenticate = asyncHandler<AuthRequest>(
  async (req: AuthRequest, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    // Check Authorization header exists and starts with "Bearer "
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Authentication required. Please log in.');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new ApiError(401, 'Authentication token missing.');
    }

    // Verify JWT token — throws if invalid or expired
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      throw new ApiError(401, 'Invalid or expired authentication token.');
    }

    // Fetch user from DB to ensure they still exist
    const user = await User.findById(decoded.sub);
    if (!user) {
      throw new ApiError(401, 'User associated with this token no longer exists.');
    }

    // Block inactive accounts
    if (user.status !== 'active') {
      throw new ApiError(403, 'Account is inactive. Please contact an administrator.');
    }

    // Attach user info to request object for downstream handlers
    req.user = {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      company: user.company,
      jobTitle: user.jobTitle,
      status: user.status,
      themePreference: user.themePreference,
    };

    next();
  }
);

/**
 * authorize middleware factory
 * - Accepts a list of allowed roles
 * - Returns middleware that checks req.user.role against allowed roles
 * - Used for role-based access control (ADMIN, MANAGER, EMPLOYEE)
 */
export function authorize(...allowedRoles: UserRole[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, 'Authentication required.'));
      return;
    }

    // Reject if user's role is not in the allowed list
    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, 'You do not have permission to perform this action.'));
      return;
    }

    next();
  };
}
