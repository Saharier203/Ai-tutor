/**
 * FICTIONAL demo data for the labelled history/results preview pages.
 * Hardcoded in the frontend only — never fetched, never persisted, and
 * always rendered under DemoPreviewBanner. Delete this module (and the
 * banner usages) when the real exams/results backend modules land.
 */

export type DemoExamType = 'mcq' | 'written'

export interface DemoExamRecord {
  id: string
  title: string
  subjectName: string
  subjectNameBn: string
  /** YYYY-MM-DD */
  date: string
  durationMinutes: number
  totalMarks: number
  obtainedMarks: number | null
  correctCount: number | null
  totalQuestions: number
  status: 'completed' | 'incomplete'
  type: DemoExamType
}

export const DEMO_EXAMS: DemoExamRecord[] = [
  {
    id: 'demo-exam-1',
    title: 'ডেমো পরীক্ষা: গণিত — সংখ্যা পদ্ধতি',
    subjectName: 'Mathematics',
    subjectNameBn: 'গণিত',
    date: '2026-12-10',
    durationMinutes: 25,
    totalMarks: 20,
    obtainedMarks: 16,
    correctCount: 8,
    totalQuestions: 10,
    status: 'completed',
    type: 'mcq',
  },
  {
    id: 'demo-exam-2',
    title: 'ডেমো পরীক্ষা: পদার্থবিজ্ঞান — গতি',
    subjectName: 'Physics',
    subjectNameBn: 'পদার্থবিজ্ঞান',
    date: '2026-12-08',
    durationMinutes: 25,
    totalMarks: 20,
    obtainedMarks: 12,
    correctCount: 6,
    totalQuestions: 10,
    status: 'completed',
    type: 'mcq',
  },
  {
    id: 'demo-exam-3',
    title: 'ডেমো পরীক্ষা: রসায়ন — পদার্থ ও তার অবস্থা',
    subjectName: 'Chemistry',
    subjectNameBn: 'রসায়ন',
    date: '2026-12-05',
    durationMinutes: 25,
    totalMarks: 20,
    obtainedMarks: 18,
    correctCount: 9,
    totalQuestions: 10,
    status: 'completed',
    type: 'mcq',
  },
  {
    id: 'demo-exam-4',
    title: 'ডেমো পরীক্ষা: গণিত — বীজগণিতের ধারণা',
    subjectName: 'Mathematics',
    subjectNameBn: 'গণিত',
    date: '2026-12-01',
    durationMinutes: 25,
    totalMarks: 20,
    obtainedMarks: 10,
    correctCount: 5,
    totalQuestions: 10,
    status: 'completed',
    type: 'mcq',
  },
  {
    id: 'demo-exam-5',
    title: 'ডেমো পরীক্ষা: পদার্থবিজ্ঞান — ভৌত রাশি ও পরিমাপ',
    subjectName: 'Physics',
    subjectNameBn: 'পদার্থবিজ্ঞান',
    date: '2026-11-27',
    durationMinutes: 25,
    totalMarks: 20,
    obtainedMarks: null,
    correctCount: null,
    totalQuestions: 10,
    status: 'incomplete',
    type: 'mcq',
  },
  {
    id: 'demo-exam-6',
    title: 'ডেমো লিখিত পরীক্ষা: রসায়ন — পদার্থ ও তার অবস্থা',
    subjectName: 'Chemistry',
    subjectNameBn: 'রসায়ন',
    date: '2026-12-12',
    durationMinutes: 45,
    totalMarks: 20,
    obtainedMarks: 14,
    correctCount: null,
    totalQuestions: 3,
    status: 'completed',
    type: 'written',
  },
]

export function demoExamPercent(exam: DemoExamRecord): number | null {
  if (exam.obtainedMarks === null || exam.totalMarks === 0) return null
  return Math.round((exam.obtainedMarks / exam.totalMarks) * 100)
}

export interface DemoAnswerQuestion {
  question: string
  options: string[]
  correctIndex: number
  yourIndex: number | null
  explanation: string
}

/** Sample questions shown inside demo answer sheets, keyed by subject name. */
export const DEMO_QUESTIONS_BY_SUBJECT: Record<string, DemoAnswerQuestion[]> = {
  Mathematics: [
    {
      question: '২ এর বর্গ কত?',
      options: ['২', '৪', '৬', '৮'],
      correctIndex: 1,
      yourIndex: 1,
      explanation: '2 × 2 = 4।',
    },
    {
      question: '√144 এর মান কত?',
      options: ['11', '12', '13', '14'],
      correctIndex: 1,
      yourIndex: 2,
      explanation: '12 × 12 = 144, তাই √144 = 12।',
    },
    {
      question: '5x = 20 হলে x এর মান কত?',
      options: ['3', '4', '5', '6'],
      correctIndex: 1,
      yourIndex: 1,
      explanation: 'x = 20 ÷ 5 = 4।',
    },
  ],
  Physics: [
    {
      question: 'বেগের একক কোনটি?',
      options: ['মিটার', 'মিটার/সেকেন্ড', 'কিলোগ্রাম', 'জুল'],
      correctIndex: 1,
      yourIndex: 1,
      explanation: 'বেগ = সরণ ÷ সময়, তাই একক মিটার/সেকেন্ড।',
    },
    {
      question: 'ভরের একক কোনটি?',
      options: ['নিউটন', 'জুল', 'কিলোগ্রাম', 'ওয়াট'],
      correctIndex: 2,
      yourIndex: 0,
      explanation: 'ভরের SI একক কিলোগ্রাম।',
    },
    {
      question: 'মুক্তভাবে পড়ন্ত বস্তুর ত্বরণ g এর প্রায় মান কত?',
      options: ['9.8 m/s²', '8.9 m/s²', '10.8 m/s²', '7.8 m/s²'],
      correctIndex: 0,
      yourIndex: 0,
      explanation: 'পৃথিবীপৃষ্ঠে g ≈ 9.8 m/s²।',
    },
  ],
  Chemistry: [
    {
      question: 'পানির রাসায়নিক সংকেত কোনটি?',
      options: ['CO₂', 'H₂O', 'O₂', 'NaCl'],
      correctIndex: 1,
      yourIndex: 1,
      explanation: 'পানির সংকেত H₂O — দুটি হাইড্রোজেন ও একটি অক্সিজেন পরমাণু।',
    },
    {
      question: 'পরমাণুর কেন্দ্রে (নিউক্লিয়াসে) থাকে—',
      options: ['ইলেকট্রন', 'প্রোটন ও নিউট্রন', 'শুধু ইলেকট্রন', 'শুধু নিউট্রন'],
      correctIndex: 1,
      yourIndex: 2,
      explanation: 'নিউক্লিয়াসে প্রোটন ও নিউট্রন থাকে; ইলেকট্রন বাইরে ঘোরে।',
    },
    {
      question: 'সোডিয়ামের প্রতীক কোনটি?',
      options: ['So', 'Sd', 'Na', 'N'],
      correctIndex: 2,
      yourIndex: 2,
      explanation: 'সোডিয়ামের প্রতীক Na (ল্যাটিন নাম Natrium থেকে)।',
    },
  ],
}

export interface DemoSubjectStat {
  subjectName: string
  subjectNameBn: string
  averagePercent: number
  examsTaken: number
}

export const DEMO_SUBJECT_STATS: DemoSubjectStat[] = [
  { subjectName: 'Mathematics', subjectNameBn: 'গণিত', averagePercent: 65, examsTaken: 2 },
  { subjectName: 'Physics', subjectNameBn: 'পদার্থবিজ্ঞান', averagePercent: 60, examsTaken: 1 },
  { subjectName: 'Chemistry', subjectNameBn: 'রসায়ন', averagePercent: 90, examsTaken: 1 },
]

export interface DemoWeekDay {
  label: string
  minutes: number
}

export const DEMO_WEEK_STUDY: DemoWeekDay[] = [
  { label: 'শনি', minutes: 45 },
  { label: 'রবি', minutes: 60 },
  { label: 'সোম', minutes: 30 },
  { label: 'মঙ্গল', minutes: 75 },
  { label: 'বুধ', minutes: 50 },
  { label: 'বৃহ', minutes: 90 },
  { label: 'শুক্র', minutes: 40 },
]

export interface DemoChapterStat {
  chapterName: string
  chapterNameBn: string
  subjectNameBn: string
  /** Demo average percent for this chapter. */
  percent: number
}

/** Fictional per-chapter demo performance, keyed to the demo chapter names. */
export const DEMO_CHAPTER_STATS: DemoChapterStat[] = [
  { chapterName: 'Demo: Number System', chapterNameBn: 'ডেমো: সংখ্যা পদ্ধতি', subjectNameBn: 'গণিত', percent: 80 },
  { chapterName: 'Demo: Algebra Basics', chapterNameBn: 'ডেমো: বীজগণিতের ধারণা', subjectNameBn: 'গণিত', percent: 50 },
  { chapterName: 'Demo: Physical Quantities and Measurement', chapterNameBn: 'ডেমো: ভৌত রাশি ও পরিমাপ', subjectNameBn: 'পদার্থবিজ্ঞান', percent: 55 },
  { chapterName: 'Demo: Motion', chapterNameBn: 'ডেমো: গতি', subjectNameBn: 'পদার্থবিজ্ঞান', percent: 65 },
  { chapterName: 'Demo: Matter and Its States', chapterNameBn: 'ডেমো: পদার্থ ও তার অবস্থা', subjectNameBn: 'রসায়ন', percent: 90 },
  { chapterName: 'Demo: Atomic Structure', chapterNameBn: 'ডেমো: পরমাণুর গঠন', subjectNameBn: 'রসায়ন', percent: 85 },
]

export const DEMO_INSIGHTS: string[] = [
  'রসায়নে সাম্প্রতিক ফলাফল সবচেয়ে ভালো — এই ধারাবাহিকতা ধরে রাখুন।',
  'গণিতে শেষ পরীক্ষায় সংখ্যা পদ্ধতি থেকে ভালো করেছেন; বীজগণিতে আরও অনুশীলন দরকার।',
  'পদার্থবিজ্ঞানে এককের প্রশ্নগুলোতে ভুল হয়েছে — এককগুলো আবার দেখে নিন।',
]
