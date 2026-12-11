import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { ConflictError, ForbiddenError, UnauthorizedError } from '../../utils/errors.js';
import { recordAudit } from '../../utils/audit.js';
import { authRepository } from './repository.js';

function sanitizeUser(user) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    status: user.status,
    roleCode: user.role.code,
    roleName: user.role.name,
    permissions: user.role.permissions?.map((rp) => rp.permission.code) || [],
    partnerId: user.partner?.id || null,
    partnerStatus: user.partner?.status || null,
    customerProfile: user.customerProfile || null,
    staffProfile: user.staffProfile || null,
  };
}

function generateTokens(user) {
  const accessToken = jwt.sign(
    { userId: user.id, roleCode: user.role.code },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
  const refreshToken = jwt.sign(
    { userId: user.id },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn }
  );
  return { accessToken, refreshToken };
}

export const authService = {
  async registerCustomer(payload, ipAddress) {
    const existing = await authRepository.findUserByEmail(payload.email);
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const customerRole = await authRepository.findRoleByCode('CUSTOMER');
    if (!customerRole) {
      throw new Error('CUSTOMER role is not seeded in database');
    }

    const passwordHash = await bcrypt.hash(payload.password, 10);
    const user = await authRepository.createCustomerUser({
      email: payload.email,
      passwordHash,
      fullName: payload.fullName,
      phone: payload.phone,
      roleId: customerRole.id,
    });

    await recordAudit({
      userId: user.id,
      action: 'CUSTOMER_REGISTERED',
      module: 'auth',
      entityId: user.id,
      ipAddress,
    });

    const tokens = generateTokens(user);
    return { user: sanitizeUser(user), ...tokens };
  },

  async login({ email, password, adminOnly = false }, ipAddress) {
    const user = await authRepository.findUserByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }
    if (user.status !== 'ACTIVE') {
      throw new ForbiddenError('Your account is currently inactive');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (adminOnly && user.role.code === 'CUSTOMER') {
      throw new ForbiddenError('Customer accounts cannot access the Admin Panel');
    }

    await authRepository.updateLastLogin(user.id);
    await recordAudit({
      userId: user.id,
      action: adminOnly ? 'ADMIN_LOGIN' : 'USER_LOGIN',
      module: 'auth',
      entityId: user.id,
      ipAddress,
    });

    const tokens = generateTokens(user);
    return { user: sanitizeUser(user), ...tokens };
  },

  async getMe(userId) {
    const user = await authRepository.findUserById(userId);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }
    return sanitizeUser(user);
  },

  async updateProfile(userId, data) {
    if (data.email) {
      const current = await authRepository.findUserById(userId);
      if (!current) throw new UnauthorizedError('User not found');
      if (data.email.toLowerCase() !== current.email) {
        if (current.role.code !== 'SUPER_ADMIN') {
          throw new ForbiddenError('Only Super Admin can change their email address');
        }
        const existingEmail = await authRepository.findUserByEmail(data.email);
        if (existingEmail && existingEmail.id !== userId) {
          throw new ConflictError('An account with this email already exists');
        }
      }
    }
    const updated = await authRepository.updateProfile(userId, data);
    return sanitizeUser(updated);
  },

  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await authRepository.findUserById(userId);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Current password is incorrect');
    }
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await authRepository.updatePassword(userId, passwordHash);
    return { updated: true };
  },
};
