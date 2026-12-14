import { MockAuthError } from '../../services/mockAuthService'

export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof MockAuthError && error.code === 'duplicate-email') {
    return 'এই ইমেইলে ইতিমধ্যে একটি অ্যাকাউন্ট আছে। লগ ইন করুন বা অন্য ইমেইল ব্যবহার করুন।'
  }

  return 'কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন।'
}
