import { ApiError } from '../../services/apiClient'

export function getAuthErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return 'কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন।'
  }

  if (error.status === 409) {
    return 'এই ইমেইলে ইতিমধ্যে একটি অ্যাকাউন্ট আছে। লগ ইন করুন বা অন্য ইমেইল ব্যবহার করুন।'
  }
  if (error.status === 429) {
    return 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।'
  }
  if (error.status === 401) {
    return 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।'
  }
  if (error.status === 0) {
    return 'সার্ভারে পৌঁছানো যাচ্ছে না। ইন্টারনেট সংযোগ ও API ঠিকানা যাচাই করুন।'
  }
  if (error.status === 400) {
    if (error.message.startsWith('name')) return 'আপনার নাম কমপক্ষে ২ অক্ষরের হতে হবে।'
    if (error.message.startsWith('email')) return 'সঠিক ইমেইল ঠিকানা দিন।'
    if (error.message.startsWith('password')) {
      return 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।'
    }
  }

  return 'কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন।'
}
