import { User } from '../models/User';
import { ThemePreference } from '../types';
import { ApiError } from '../utils/ApiError';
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

    const token = signToken({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return { user: user.toJSON(), token };
  },

  async login(email: string, password: string) {
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }

    if (user.status !== 'active') {
      throw new ApiError(403, 'Account is inactive. Please contact an administrator.');
    }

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

  async getProfile(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    return user.toJSON();
  },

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
};
