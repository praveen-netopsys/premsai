import { prisma } from '../../config/prisma.js';

export const authRepository = {
  findUserByEmail(email) {
    return prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
        partner: true,
        staffProfile: true,
        customerProfile: true,
      },
    });
  },

  findUserById(id) {
    return prisma.user.findUnique({
      where: { id },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
        partner: true,
        staffProfile: true,
        customerProfile: true,
      },
    });
  },

  findRoleByCode(code) {
    return prisma.role.findUnique({ where: { code } });
  },

  createCustomerUser({ email, passwordHash, fullName, phone, roleId }) {
    return prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        fullName,
        phone,
        roleId,
        customerProfile: {
          create: {
            country: 'India',
            preferredCurrency: 'INR',
          },
        },
      },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
        customerProfile: true,
      },
    });
  },

  updateLastLogin(userId) {
    return prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    });
  },

  updateProfile(userId, data) {
    const { fullName, email, phone, ...profileData } = data;
    return prisma.user.update({
      where: { id: userId },
      data: {
        ...(fullName ? { fullName } : {}),
        ...(email ? { email: email.toLowerCase() } : {}),
        ...(phone !== undefined ? { phone } : {}),
        customerProfile: Object.keys(profileData).length
          ? {
              upsert: {
                create: profileData,
                update: profileData,
              },
            }
          : undefined,
      },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
        partner: true,
        staffProfile: true,
        customerProfile: true,
      },
    });
  },

  updatePassword(userId, passwordHash) {
    return prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  },
};
