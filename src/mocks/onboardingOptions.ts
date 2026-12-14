import type {
  ClassOption,
  CurriculumVersionOption,
  DailyStudyOption,
  GoalOption,
  TargetGpaOption,
} from '../types/onboarding'

export const classOptions: ClassOption[] = [
  { id: 'class-6', label: 'ষষ্ঠ শ্রেণি', stage: 'মাধ্যমিক প্রস্তুতি', examName: 'বার্ষিক পরীক্ষা' },
  { id: 'class-7', label: 'সপ্তম শ্রেণি', stage: 'মাধ্যমিক প্রস্তুতি', examName: 'বার্ষিক পরীক্ষা' },
  { id: 'class-8', label: 'অষ্টম শ্রেণি', stage: 'মাধ্যমিক প্রস্তুতি', examName: 'বার্ষিক পরীক্ষা' },
  { id: 'class-9', label: 'নবম শ্রেণি', stage: 'SSC প্রস্তুতি', examName: 'SSC পরীক্ষা' },
  { id: 'class-10', label: 'দশম শ্রেণি', stage: 'SSC প্রস্তুতি', examName: 'SSC পরীক্ষা' },
  { id: 'class-11', label: 'একাদশ শ্রেণি', stage: 'HSC প্রস্তুতি', examName: 'HSC পরীক্ষা' },
  { id: 'class-12', label: 'দ্বাদশ শ্রেণি', stage: 'HSC প্রস্তুতি', examName: 'HSC পরীক্ষা' },
]

function buildVersions(
  classId: string,
  options: Array<{ id: string; label: string; description: string }>,
): CurriculumVersionOption[] {
  return options.map((option) => ({ ...option, classId }))
}

const versionsByClass: Record<string, CurriculumVersionOption[]> = {
  'class-6': buildVersions('class-6', [
    { id: 'nctb-2023', label: 'জাতীয় শিক্ষাক্রম ২০২৩', description: 'বর্তমান শ্রেণির পাঠ্যক্রম অনুযায়ী।' },
    { id: 'nctb-legacy', label: 'সংশোধিত পুরোনো শিক্ষাক্রম', description: 'পুরোনো সিলেবাসে পড়ছেন এমন শিক্ষার্থীদের জন্য।' },
  ]),
  'class-7': buildVersions('class-7', [
    { id: 'nctb-2023', label: 'জাতীয় শিক্ষাক্রম ২০২৩', description: 'বর্তমান শ্রেণির পাঠ্যক্রম অনুযায়ী।' },
    { id: 'nctb-legacy', label: 'সংশোধিত পুরোনো শিক্ষাক্রম', description: 'পুরোনো সিলেবাসে পড়ছেন এমন শিক্ষার্থীদের জন্য।' },
  ]),
  'class-8': buildVersions('class-8', [
    { id: 'nctb-2023', label: 'জাতীয় শিক্ষাক্রম ২০২৩', description: 'বর্তমান শ্রেণির পাঠ্যক্রম অনুযায়ী।' },
    { id: 'nctb-legacy', label: 'সংশোধিত পুরোনো শিক্ষাক্রম', description: 'পুরোনো সিলেবাসে পড়ছেন এমন শিক্ষার্থীদের জন্য।' },
  ]),
  'class-9': buildVersions('class-9', [
    { id: 'ssc-2023', label: 'জাতীয় শিক্ষাক্রম ২০২৩', description: 'SSC-এর বর্তমান পাঠ্যক্রম অনুযায়ী।' },
    { id: 'ssc-legacy', label: 'সংশোধিত পুরোনো সিলেবাস', description: 'আগের সিলেবাসের বিষয়গুলো ধরে প্রস্তুতি।' },
  ]),
  'class-10': buildVersions('class-10', [
    { id: 'ssc-2023', label: 'জাতীয় শিক্ষাক্রম ২০২৩', description: 'SSC-এর বর্তমান পাঠ্যক্রম অনুযায়ী।' },
    { id: 'ssc-legacy', label: 'সংশোধিত পুরোনো সিলেবাস', description: 'আগের সিলেবাসের বিষয়গুলো ধরে প্রস্তুতি।' },
  ]),
  'class-11': buildVersions('class-11', [
    { id: 'hsc-2027', label: 'HSC ২০২৭ ব্যাচ', description: 'একাদশ-দ্বাদশের চলতি ব্যাচের সিলেবাস।' },
    { id: 'hsc-2028', label: 'HSC ২০২৮ ব্যাচ', description: 'পরবর্তী ব্যাচের প্রস্তুতি পরিকল্পনা।' },
  ]),
  'class-12': buildVersions('class-12', [
    { id: 'hsc-2027', label: 'HSC ২০২৭ ব্যাচ', description: 'এ বছরের HSC পরীক্ষার সিলেবাস।' },
    { id: 'hsc-2028', label: 'HSC ২০২৮ ব্যাচ', description: 'পরবর্তী ব্যাচের প্রস্তুতি পরিকল্পনা।' },
  ]),
}

export const goalOptions: GoalOption[] = [
  { id: 'daily-habit', label: 'প্রতিদিন নিয়মিত পড়া', description: 'ছোট ছোট সেশন, প্রতিদিনের অভ্যাস।' },
  { id: 'board-prep', label: 'বোর্ড পরীক্ষার প্রস্তুতি', description: 'বোর্ড-ধাঁচের প্রশ্নে আত্মবিশ্বাস।' },
  { id: 'weak-topics', label: 'দুর্বল টপিক শক্ত করা', description: 'যেখানে আটকে আছেন, সেখান থেকেই শুরু।' },
  { id: 'mcq-practice', label: 'MCQ অনুশীলন', description: 'দ্রুত ও নির্ভুল উত্তরের অভ্যাস।' },
  { id: 'creative-writing', label: 'সৃজনশীল লেখা', description: 'উত্তর সাজানো ও লেখার চর্চা।' },
  { id: 'revision', label: 'রিভিশন মিস না করা', description: 'সময়মতো ফিরে দেখা, মনে রাখা।' },
]

export const dailyStudyOptions: DailyStudyOption[] = [
  { minutes: 30, label: '৩০ মিনিট', description: 'ছোট শুরু' },
  { minutes: 60, label: '১ ঘণ্টা', description: 'প্রতিদিনের ছন্দ' },
  { minutes: 120, label: '২ ঘণ্টা', description: 'গভীর প্রস্তুতি' },
  { minutes: 180, label: '৩ ঘণ্টা+', description: 'বোর্ড ফোকাস' },
]

export const targetGpaOptions: TargetGpaOption[] = [
  { id: '5.00', label: '৫.০০' },
  { id: '4.50', label: '৪.৫০' },
  { id: '4.00', label: '৪.০০' },
  { id: '3.50', label: '৩.৫০' },
  { id: 'best', label: 'নিজের সেরাটা' },
]

export function getClassOption(classId: string): ClassOption | undefined {
  return classOptions.find((option) => option.id === classId)
}

export function getCurriculumVersions(classId: string): CurriculumVersionOption[] {
  return versionsByClass[classId] ?? []
}

export function getCurriculumVersion(
  classId: string,
  versionId: string,
): CurriculumVersionOption | undefined {
  return getCurriculumVersions(classId).find((option) => option.id === versionId)
}

export function getGoalOptions(goalIds: string[]): GoalOption[] {
  return goalOptions.filter((option) => goalIds.includes(option.id))
}

export function getDailyStudyLabel(minutes: number): string {
  return dailyStudyOptions.find((option) => option.minutes === minutes)?.label ?? 'নির্ধারিত হয়নি'
}

export function getTargetGpaLabel(id: string): string {
  return targetGpaOptions.find((option) => option.id === id)?.label ?? id
}

export function getRecommendedExamName(classId: string): string {
  return getClassOption(classId)?.examName ?? 'লক্ষ্য পরীক্ষা'
}

export function getExamYearOptions(): number[] {
  const currentYear = new Date().getFullYear()
  return [currentYear + 1, currentYear + 2, currentYear + 3]
}
