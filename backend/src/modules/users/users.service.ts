import { Class } from '../curriculum/class.model';
import { CurriculumVersion } from '../curriculum/curriculum-version.model';
import { UpdateMeInput } from './users.validation';
import { User, UserDocument } from './user.model';

export interface PublicOnboarding {
  completed: boolean;
  completedAt: string | null;
  classId: string | null;
  curriculumVersionId: string | null;
  goalIds: string[];
  dailyMinutes: number | null;
  examName: string | null;
  examYear: number | null;
  examDate: string | null;
  targetGpa: string | null;
}

export interface PublicProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
  onboarding: PublicOnboarding;
}

export class UserProfileError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'UserProfileError';
    this.status = status;
  }
}

const CLASS_UNAVAILABLE = 'Selected class is not available';
const VERSION_UNAVAILABLE = 'Selected curriculum version is not available';
const VERSION_MISMATCH = 'Selected curriculum version does not belong to the selected class';

function dateOnly(value: Date | null | undefined): string | null {
  if (!value) return null;
  return value.toISOString().slice(0, 10);
}

function displayName(user: Pick<UserDocument, 'name' | 'email'>): string {
  const name = user.name?.trim();
  if (name) return name;
  return user.email.split('@')[0] || 'শিক্ষার্থী';
}

function toPublicProfile(user: UserDocument): PublicProfile {
  return {
    id: String(user._id),
    name: displayName(user),
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    onboarding: {
      completed: user.onboardingCompleted,
      completedAt: user.onboardingCompletedAt ? user.onboardingCompletedAt.toISOString() : null,
      classId: user.class ? String(user.class) : null,
      curriculumVersionId: user.curriculumVersion ? String(user.curriculumVersion) : null,
      goalIds: user.goalIds ?? [],
      dailyMinutes: user.dailyMinutes ?? null,
      examName: user.examName ?? null,
      examYear: user.examYear ?? null,
      examDate: dateOnly(user.examDate),
      targetGpa: user.targetGpa ?? null,
    },
  };
}

async function requireActiveClass(classId: string): Promise<void> {
  const doc = await Class.findById(classId).select('isActive');
  if (!doc || !doc.isActive) {
    throw new UserProfileError(CLASS_UNAVAILABLE, 400);
  }
}

async function requireActiveVersion(
  curriculumVersionId: string,
  classId: string
): Promise<void> {
  const doc = await CurriculumVersion.findById(curriculumVersionId).select('class isActive');
  if (!doc || !doc.isActive) {
    throw new UserProfileError(VERSION_UNAVAILABLE, 400);
  }
  if (String(doc.class) !== classId) {
    throw new UserProfileError(VERSION_MISMATCH, 400);
  }
}

function requiredFieldsComplete(user: UserDocument): boolean {
  return Boolean(
    user.class &&
      user.curriculumVersion &&
      Array.isArray(user.goalIds) &&
      user.goalIds.length > 0 &&
      user.dailyMinutes !== null &&
      user.dailyMinutes !== undefined &&
      user.examName &&
      user.examYear !== null &&
      user.examYear !== undefined &&
      user.targetGpa
  );
}

export async function getProfile(userId: string): Promise<PublicProfile> {
  const user = await User.findById(userId);
  if (!user) {
    throw new UserProfileError('User not found', 401);
  }
  return toPublicProfile(user);
}

export async function updateProfile(
  userId: string,
  input: UpdateMeInput
): Promise<PublicProfile> {
  const user = await User.findById(userId);
  if (!user) {
    throw new UserProfileError('User not found', 401);
  }

  if (input.name !== undefined) {
    user.name = input.name;
  }

  if (input.onboarding !== undefined) {
    const patch = input.onboarding;
    const currentClassId = user.class ? String(user.class) : null;
    const currentVersionId = user.curriculumVersion ? String(user.curriculumVersion) : null;
    const nextClassId = patch.classId ?? currentClassId;
    const nextVersionId = patch.curriculumVersionId ?? currentVersionId;

    if (patch.classId !== undefined) {
      await requireActiveClass(patch.classId);
      user.class = patch.classId;
      if (patch.curriculumVersionId === undefined) {
        // A class change without a version invalidates the old version choice.
        user.curriculumVersion = null;
      }
    }

    if (patch.curriculumVersionId !== undefined) {
      if (!nextClassId) {
        throw new UserProfileError('classId is required when curriculumVersionId is set', 400);
      }
      await requireActiveVersion(patch.curriculumVersionId, nextClassId);
      user.curriculumVersion = patch.curriculumVersionId;
    } else if (
      patch.classId !== undefined &&
      nextClassId &&
      nextVersionId &&
      nextVersionId !== currentVersionId
    ) {
      await requireActiveVersion(nextVersionId, nextClassId);
    }

    if (patch.goalIds !== undefined) user.goalIds = patch.goalIds;
    if (patch.dailyMinutes !== undefined) user.dailyMinutes = patch.dailyMinutes;
    if (patch.examName !== undefined) user.examName = patch.examName;
    if (patch.examYear !== undefined) user.examYear = patch.examYear;
    if (patch.targetGpa !== undefined) user.targetGpa = patch.targetGpa;
    if (patch.examDate !== undefined) {
      if (patch.examDate === null || patch.examDate === '') {
        user.examDate = null;
      } else {
        const parsed = new Date(`${patch.examDate}T00:00:00.000Z`);
        if (Number.isNaN(parsed.getTime())) {
          throw new UserProfileError('examDate must be a valid date', 400);
        }
        user.examDate = parsed;
      }
    }

    const nowComplete = requiredFieldsComplete(user);
    if (nowComplete && !user.onboardingCompleted) {
      user.onboardingCompleted = true;
      user.onboardingCompletedAt = new Date();
    } else if (nowComplete) {
      user.onboardingCompleted = true;
    } else {
      user.onboardingCompleted = false;
      user.onboardingCompletedAt = null;
    }
  }

  await user.save();
  return toPublicProfile(user);
}
