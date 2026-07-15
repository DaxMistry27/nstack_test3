import express from 'express';

import { AuthController } from './auth.controller.js';

import { authMiddleware } from '../../middleware/auth.middleware.js';

import { validate } from '../../middleware/validate.middleware.js';

import { registerSchema, loginSchema } from '../../validation/auth.schema.js';

const authRouter = express.Router();

const authController = new AuthController();

// Register new user
authRouter.post('/register', validate(registerSchema), authController.register);

// Login user
authRouter.post('/login', validate(loginSchema), authController.login);

// Logout user
authRouter.post('/logout', authMiddleware, authController.logout);

// Refresh access token
authRouter.post('/refresh', authController.refresh);

export default authRouter;
