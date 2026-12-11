import { prisma } from '../config/prisma.js';

export async function recordAudit({ userId, action, module, entityId, oldValue, newValue, ipAddress }) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: userId || null,
        action,
        module,
        entityId: entityId || null,
        oldValue: oldValue ?? undefined,
        newValue: newValue ?? undefined,
        ipAddress: ipAddress || null,
      },
    });
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
}
