import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { authService } from './service.js';

export const authController = {
  register: asyncHandler(async (req, res) => {
    const result = await authService.registerCustomer(req.body, req.ip);
    return sendSuccess(res, 'Registration successful', result, 201);
  }),

  login: asyncHandler(async (req, res) => {
    const result = await authService.login({ ...req.body, adminOnly: false }, req.ip);
    return sendSuccess(res, 'Login successful', result);
  }),

  adminLogin: asyncHandler(async (req, res) => {
    const result = await authService.login({ ...req.body, adminOnly: true }, req.ip);
    return sendSuccess(res, 'Admin login successful', result);
  }),

  me: asyncHandler(async (req, res) => {
    const user = await authService.getMe(req.user.id);
    return sendSuccess(res, 'Profile retrieved', user);
  }),

  updateProfile: asyncHandler(async (req, res) => {
    const user = await authService.updateProfile(req.user.id, req.body);
    return sendSuccess(res, 'Profile updated successfully', user);
  }),

  changePassword: asyncHandler(async (req, res) => {
    const result = await authService.changePassword(req.user.id, req.body);
    return sendSuccess(res, 'Password changed successfully', result);
  }),
};
