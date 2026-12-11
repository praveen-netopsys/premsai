import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

const transporter = env.smtpUser
  ? nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      auth: { user: env.smtpUser, pass: env.smtpPass },
    })
  : null;

export async function sendNotificationEmail({ to, subject, html }) {
  if (!transporter) {
    logger.info('Email simulated (SMTP not configured)', { to, subject });
    return { simulated: true };
  }
  return transporter.sendMail({
    from: env.smtpFrom,
    to,
    subject,
    html,
  });
}
