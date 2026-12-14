import { NextFunction, Request, Response } from 'express';
import { fail, ok } from '../../shared/response';
import { parseInput } from '../../shared/validation';
import { getProfile, updateProfile, UserProfileError } from './users.service';
import { updateMeSchema } from './users.validation';

function requireUserId(req: Request): string | null {
  return req.user?.id ?? null;
}

export async function handleGetMe(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    if (!userId) {
      next(new Error('Authenticated route reached without req.user'));
      return;
    }
    const profile = await getProfile(userId);
    res.status(200).json(ok(profile));
  } catch (err) {
    if (err instanceof UserProfileError) {
      res.status(err.status).json(fail(err.message));
      return;
    }
    next(err);
  }
}

export async function handleUpdateMe(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    if (!userId) {
      next(new Error('Authenticated route reached without req.user'));
      return;
    }
    const { data, message } = parseInput(updateMeSchema, req.body);
    if (!data) {
      res.status(400).json(fail(message as string));
      return;
    }
    const profile = await updateProfile(userId, data);
    res.status(200).json(ok(profile));
  } catch (err) {
    if (err instanceof UserProfileError) {
      res.status(err.status).json(fail(err.message));
      return;
    }
    next(err);
  }
}
