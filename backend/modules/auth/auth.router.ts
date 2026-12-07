import { Router, Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service.js';
import { sendSuccess } from '../../common/response.js';
import { authenticateJwt, getCorrelationId } from '../../common/middleware.js';

export const authRouter = Router();

authRouter.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await AuthService.register(req.body, getCorrelationId(req));
    return sendSuccess(res, result, 201);
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await AuthService.login(req.body, getCorrelationId(req));
    return sendSuccess(res, result, 200);
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await AuthService.getMe(req.user!.id);
    return sendSuccess(res, result, 200);
  } catch (err) {
    next(err);
  }
});

authRouter.patch('/profile', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await AuthService.updateProfile(req.user!.id, req.body, getCorrelationId(req));
    return sendSuccess(res, result, 200);
  } catch (err) {
    next(err);
  }
});

authRouter.post('/change-password', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await AuthService.changePassword(req.user!.id, req.body, getCorrelationId(req));
    return sendSuccess(res, result, 200);
  } catch (err) {
    next(err);
  }
});

authRouter.get('/config', (_req: Request, res: Response) => {
  return sendSuccess(res, {
    google_client_id: process.env.GOOGLE_CLIENT_ID?.trim() || null,
  });
});

authRouter.post('/forgot-password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await AuthService.forgotPassword(req.body?.identifier, getCorrelationId(req));
    return sendSuccess(res, result, 200);
  } catch (err) {
    next(err);
  }
});

authRouter.post('/reset-password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await AuthService.resetPassword(
      req.body?.identifier,
      req.body?.code,
      req.body?.new_password,
      getCorrelationId(req)
    );
    return sendSuccess(res, result, 200);
  } catch (err) {
    next(err);
  }
});

authRouter.post('/google', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await AuthService.loginWithGoogle(req.body?.credential, getCorrelationId(req));
    return sendSuccess(res, result, 200);
  } catch (err) {
    next(err);
  }
});
