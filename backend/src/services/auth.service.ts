/**
 * auth.service.ts
 * Handles all authentication business logic:
 * - User registration and login
 * - Profile management
 * - Password change
 * - Forgot password / reset password (via Resend email)
 * - Google OAuth sign-in
 */

import crypto from 'crypto';
import { User } from '../models/User';
import { ThemePreference } from '../types';
import { ApiError } from '../utils/ApiError';
import { sendPasswordResetEmail } from '../utils/email';
import { signToken } from '../utils/jwt';

interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  company?: string;
  jobTitle?: string;
  department?: string;
}

interface UpdateProfileInput {
  fullName?: string;
  email?: string;
  company?: string;
  jobTitle?: string;
  department?: string;
  themePreference?: ThemePreference;
}

export const authService = {
  /**
   * Register a new user.
   * - Checks for duplicate email
   * - Creates user with EMPLOYEE role by default
   * - Returns user data + signed JWT token
   */
  async register(input: RegisterInput) {
    const existing = await User.findOne({ email: input.email.toLowerCase() });
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists');
    }

    const user = await User.create({
      fullName: input.fullName,
      email: input.email.toLowerCase(),
      password: input.password,
      role: 'EMPLOYEE',
      company: input.company || 'Shnoor LLC',
      jobTitle: input.jobTitle || '',
      department: input.department || '',
    });

    // Sign JWT token with user id, email and role
    const token = signToken({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return { user: user.toJSON(), token };
  },

  /**
   * Login an existing user.
   * - Validates email and password
   * - Checks account is active
   * - Updates lastLoginAt timestamp
   * - Returns user data + signed JWT token
   */
  async login(email: string, password: string) {
    // Fetch user with password field (excluded by default)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }

    if (user.status !== 'active') {
      throw new ApiError(403, 'Account is inactive. Please contact an administrator.');
    }

    // Compare provided password with bcrypt hash
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid email or password');
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signToken({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return { user: user.toJSON(), token };
  },

  /**
   * Get user profile by ID.
   */
  async getProfile(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    return user.toJSON();
  },

  /**
   * Update user profile fields.
   * - Checks for duplicate email if email is being changed
   */
  async updateProfile(userId: string, input: UpdateProfileInput) {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    if (input.email && input.email.toLowerCase() !== user.email) {
      const duplicate = await User.findOne({
        email: input.email.toLowerCase(),
        _id: { $ne: user._id },
      });
      if (duplicate) {
        throw new ApiError(409, 'Email is already in use by another account');
      }
      user.email = input.email.toLowerCase();
    }

    if (input.fullName !== undefined) user.fullName = input.fullName;
    if (input.company !== undefined) user.company = input.company;
    if (input.jobTitle !== undefined) user.jobTitle = input.jobTitle;
    if (input.department !== undefined) user.department = input.department;
    if (input.themePreference !== undefined) user.themePreference = input.themePreference;

    await user.save();
    return user.toJSON();
  },

  /**
   * Change user password.
   * - Verifies current password before updating
   * - bcrypt hashing is handled by the User model pre-save hook
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await User.findById(userId).select('+password');
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new ApiError(400, 'Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();
  },

  /**
   * Forgot Password — Step 1.
   * - Generates a secure random token (32 bytes)
   * - Stores SHA-256 hash of token in DB with 1 hour expiry
   * - Sends raw token to user's email via Resend
   * - Always returns success to prevent email enumeration attacks
   */
  async forgotPassword(email: string) {
    const user = await User.findOne({ email: email.toLowerCase() });
    // Return silently if user not found — prevents revealing registered emails
    if (!user) return;

    // Generate raw token and store its hash in DB
    const token = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // expires in 1 hour
    await user.save();

    // Send reset link with raw token to user's email
    await sendPasswordResetEmail(user.email, token);
  },

  /**
   * Reset Password — Step 2.
   * - Hashes the incoming token and matches against DB
   * - Checks token has not expired
   * - Updates password and clears reset token fields
   */
  async resetPassword(token: string, newPassword: string) {
    // Hash the token from URL to compare with stored hash
    const hashed = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: new Date() }, // token must not be expired
    }).select('+resetPasswordToken +resetPasswordExpires');

    if (!user) {
      throw new ApiError(400, 'Reset token is invalid or has expired');
    }

    // Update password and clear reset token fields
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
  },

  /**
   * Google OAuth Sign-In.
   * - If user exists with same email, links Google ID to account
   * - If user does not exist, creates a new account with EMPLOYEE role
   * - Returns user data + signed JWT token
   */
  async googleAuth(profile: { id: string; email: string; fullName: string; avatarUrl?: string }) {
    let user = await User.findOne({ email: profile.email.toLowerCase() }).select('+googleId');

    if (user) {
      // Link Google ID to existing account if not already linked
      if (!user.googleId) {
        user.googleId = profile.id;
        await user.save();
      }
    } else {
      // Create new user from Google profile
      user = await User.create({
        fullName: profile.fullName,
        email: profile.email.toLowerCase(),
        googleId: profile.id,
        avatarUrl: profile.avatarUrl || '',
        role: 'EMPLOYEE',
        company: 'Shnoor LLC',
      });
    }

    const token = signToken({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return { user: user.toJSON(), token };
  },
};
