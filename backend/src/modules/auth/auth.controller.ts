import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { AppConfig } from '../../config/env';
import { fail, ok } from '../../shared/response';
import { AuthError, login, register } from './auth.service';
import { formatZodError, loginSchema, registerSchema } from './auth.validation';

function parseBody<T>(schema: z.ZodType<T>, body: unknown): { data?: T; message?: string } {
  const result = schema.safeParse(body);
  if (!result.success) {
    return { message: formatZodError(result.error) };
  }
  return { data: result.data };
}

export function createAuthHandlers(config: AppConfig) {
  return {
    async handleRegister(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const { data, message } = parseBody(registerSchema, req.body);
        if (!data) {
          res.status(400).json(fail(message as string));
          return;
        }
        const user = await register(data);
        res.status(201).json(ok(user));
      } catch (err) {
        if (err instanceof AuthError) {
          res.status(err.status).json(fail(err.message));
          return;
        }
        next(err);
      }
    },

    async handleLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const { data, message } = parseBody(loginSchema, req.body);
        if (!data) {
          res.status(400).json(fail(message as string));
          return;
        }
        const result = await login(data, config);
        res.status(200).json(ok(result));
      } catch (err) {
        if (err instanceof AuthError) {
          res.status(err.status).json(fail(err.message));
          return;
        }
        next(err);
      }
    },
  };
}
