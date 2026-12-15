import { NextFunction, Response } from 'express';
import { User } from '../models/User';
import { AuthRequest, UserRole } from '../types';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { verifyToken } from '../utils/jwt';

export const authenticate = asyncHandler<AuthRequest>(
  async (req: AuthRequest, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Authentication required. Please log in.');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new ApiError(401, 'Authentication token missing.');
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      throw new ApiError(401, 'Invalid or expired authentication token.');
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      throw new ApiError(401, 'User associated with this token no longer exists.');
    }

    if (user.status !== 'active') {
      throw new ApiError(403, 'Account is inactive. Please contact an administrator.');
    }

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

export function authorize(...allowedRoles: UserRole[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, 'Authentication required.'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new ApiError(
          403,
          'You do not have permission to perform this action.'
        )
      );
      return;
    }

    next();
  };
}
