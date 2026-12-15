import { User } from '../models/User';
import { AccountStatus, AuthenticatedUser, PaginationMeta, UserRole } from '../types';
import { ApiError } from '../utils/ApiError';

export interface ListUsersQuery {
  search: string;
  role: 'all' | UserRole;
  status: 'all' | AccountStatus;
  page: number;
  limit: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const userService = {
  async list(
    query: ListUsersQuery
  ): Promise<{ users: unknown[]; meta: PaginationMeta }> {
    const filter: Record<string, unknown> = {};

    if (query.role !== 'all') filter.role = query.role;
    if (query.status !== 'all') filter.status = query.status;
    if (query.search) {
      const regex = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [{ fullName: regex }, { email: regex }, { company: regex }];
    }

    const skip = (query.page - 1) * query.limit;
    const [total, users] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit),
    ]);

    return {
      users: users.map((u) => u.toJSON()),
      meta: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  },

  async listAssignableDirectory() {
    const users = await User.find({ status: 'active' })
      .select('fullName email role company')
      .sort({ fullName: 1 });
    return users.map((u) => ({
      id: u._id.toString(),
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      company: u.company,
    }));
  },

  async updateRole(targetId: string, role: UserRole, actor: AuthenticatedUser) {
    const target = await User.findById(targetId);
    if (!target) {
      throw new ApiError(404, 'User not found');
    }

    if (target._id.toString() === actor.id && role !== 'ADMIN') {
      const adminCount = await User.countDocuments({ role: 'ADMIN', status: 'active' });
      if (adminCount <= 1) {
        throw new ApiError(400, 'Cannot remove ADMIN role from the last active administrator');
      }
    }

    target.role = role;
    await target.save();
    return target.toJSON();
  },

  async updateStatus(targetId: string, status: AccountStatus, actor: AuthenticatedUser) {
    const target = await User.findById(targetId);
    if (!target) {
      throw new ApiError(404, 'User not found');
    }

    if (target._id.toString() === actor.id && status !== 'active') {
      throw new ApiError(400, 'You cannot deactivate your own account');
    }

    target.status = status;
    await target.save();
    return target.toJSON();
  },
};
