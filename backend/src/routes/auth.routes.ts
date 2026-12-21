import { Router, RequestHandler } from 'express';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { authController } from '../controllers/auth.controller';
import { env } from '../config/env';
import { authenticate } from '../middleware/auth.middleware';
import { authLimiter } from '../middleware/rateLimit.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from '../validators/auth.validator';
import { authService } from '../services/auth.service';

passport.use(
  new GoogleStrategy(
    {
      clientID: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${env.FRONTEND_URL.replace('5173', '3000')}/api/auth/google/callback`,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        if (!email) return done(new Error('No email from Google'));
        const result = await authService.googleAuth({
          id: profile.id,
          email,
          fullName: profile.displayName,
          avatarUrl: profile.photos?.[0]?.value,
        });
        done(null, result);
      } catch (err) {
        done(err as Error);
      }
    }
  )
);

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/logout', authenticate as unknown as RequestHandler, authController.logout);
router.get('/me', authenticate as unknown as RequestHandler, authController.getMe);
router.put('/profile', authenticate as unknown as RequestHandler, validate(updateProfileSchema), authController.updateProfile);
router.put('/change-password', authenticate as unknown as RequestHandler, validate(changePasswordSchema), authController.changePassword);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), authController.resetPassword);

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));
router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${env.FRONTEND_URL}/login?error=google` }),
  authController.googleCallback
);

export default router;
