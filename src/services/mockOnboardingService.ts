import type { StudentOnboardingProfile } from '../types/onboarding'
import { readJson, writeJson } from '../utils/storage'

const ONBOARDING_PREFIX = 'prostuti.demo.onboarding.v1.'
const MOCK_DELAY = 450

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export function getOnboarding(email?: string): StudentOnboardingProfile | null {
  const key = email ? `${ONBOARDING_PREFIX}${email.trim().toLowerCase()}` : 'prostuti.demo.onboarding.v1'
  return readJson<StudentOnboardingProfile>(key)
}

export async function saveOnboarding(
  profile: StudentOnboardingProfile,
  email?: string
): Promise<StudentOnboardingProfile> {
  await wait(MOCK_DELAY)
  const key = email ? `${ONBOARDING_PREFIX}${email.trim().toLowerCase()}` : 'prostuti.demo.onboarding.v1'
  writeJson(key, profile)
  return profile
}
