/**
 * FICTIONAL demo question bank + demo exam catalogue for the frontend-only
 * exam experience (setup → session → result). Hardcoded, never fetched,
 * never persisted server-side; always rendered under DemoPreviewBanner.
 * Delete with the demo preview pages when the real exams backend lands.
 */

export interface DemoQuestion {
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export const DEMO_QUESTION_BANK: Record<string, DemoQuestion[]> = {
  Mathematics: [
    { question: '২ এর বর্গ কত?', options: ['২', '৪', '৬', '৮'], correctIndex: 1, explanation: '2 × 2 = 4।' },
    { question: '√144 এর মান কত?', options: ['11', '12', '13', '14'], correctIndex: 1, explanation: '12 × 12 = 144, তাই √144 = 12।' },
    { question: '5x = 20 হলে x এর মান কত?', options: ['3', '4', '5', '6'], correctIndex: 1, explanation: 'x = 20 ÷ 5 = 4।' },
    { question: 'ত্রিভুজের তিন কোণের সমষ্টি কত?', options: ['90°', '180°', '270°', '360°'], correctIndex: 1, explanation: 'ত্রিভুজের কোণত্রয়ের সমষ্টি 180°।' },
    { question: '200 এর 15% কত?', options: ['20', '25', '30', '35'], correctIndex: 2, explanation: '200 × 15/100 = 30।' },
    { question: 'বৃত্তের ক্ষেত্রফল কোনটি?', options: ['2πr', 'πr²', 'πr', '2πr²'], correctIndex: 1, explanation: 'বৃত্তের ক্ষেত্রফল = πr²।' },
  ],
  Physics: [
    { question: 'বেগের একক কোনটি?', options: ['মিটার', 'মিটার/সেকেন্ড', 'কিলোগ্রাম', 'জুল'], correctIndex: 1, explanation: 'বেগ = সরণ ÷ সময়, তাই একক মিটার/সেকেন্ড।' },
    { question: 'ভরের একক কোনটি?', options: ['নিউটন', 'জুল', 'কিলোগ্রাম', 'ওয়াট'], correctIndex: 2, explanation: 'ভরের SI একক কিলোগ্রাম।' },
    { question: 'মুক্তভাবে পড়ন্ত বস্তুর ত্বরণ g এর প্রায় মান কত?', options: ['9.8 m/s²', '8.9 m/s²', '10.8 m/s²', '7.8 m/s²'], correctIndex: 0, explanation: 'পৃথিবীপৃষ্ঠে g ≈ 9.8 m/s²।' },
    { question: 'বলের SI একক কোনটি?', options: ['জুল', 'নিউটন', 'প্যাসকেল', 'ওয়াট'], correctIndex: 1, explanation: 'বল = ভর × ত্বরণ, একক নিউটন (kg·m/s²)।' },
    { question: 'মহাকর্ষীয় স্থিতিশক্তির রাশিমালা কোনটি?', options: ['½mv²', 'mgh', 'mv', 'F/m'], correctIndex: 1, explanation: 'স্থিতিশক্তি = mgh (ভর × অভিকর্ষ × উচ্চতা)।' },
    { question: 'শূন্যে আলোর বেগ প্রায় কত?', options: ['3×10⁸ m/s', '3×10⁶ m/s', '1.5×10⁸ m/s', '9.8×10⁸ m/s'], correctIndex: 0, explanation: 'শূন্যে আলোর বেগ প্রায় 3×10⁸ মিটার/সেকেন্ড।' },
  ],
  Chemistry: [
    { question: 'পানির রাসায়নিক সংকেত কোনটি?', options: ['CO₂', 'H₂O', 'O₂', 'NaCl'], correctIndex: 1, explanation: 'পানির সংকেত H₂O — দুটি হাইড্রোজেন ও একটি অক্সিজেন পরমাণু।' },
    { question: 'পরমাণুর কেন্দ্রে (নিউক্লিয়াসে) থাকে—', options: ['ইলেকট্রন', 'প্রোটন ও নিউট্রন', 'শুধু নিউট্রন', 'শুধু ইলেকট্রন'], correctIndex: 1, explanation: 'নিউক্লিয়াসে প্রোটন ও নিউট্রন থাকে; ইলেকট্রন বাইরে ঘোরে।' },
    { question: 'সোডিয়ামের প্রতীক কোনটি?', options: ['So', 'Sd', 'Na', 'N'], correctIndex: 2, explanation: 'সোডিয়ামের প্রতীক Na (ল্যাটিন নাম Natrium থেকে)।' },
    { question: 'অক্সিজেনের পারমাণবিক সংখ্যা কত?', options: ['6', '7', '8', '9'], correctIndex: 2, explanation: 'অক্সিজেনের প্রোটন সংখ্যা 8, তাই পারমাণবিক সংখ্যা 8।' },
    { question: 'নিচের কোনটি ধাতু?', options: ['কার্বন', 'লোহা', 'অক্সিজেন', 'সালফার'], correctIndex: 1, explanation: 'লোহা একটি ধাতু; বাকিগুলো অধাতু।' },
    { question: 'এসিডের স্বাদ সাধারণত কেমন?', options: ['মিষ্টি', 'লবণাক্ত', 'টক', 'তিক্ত'], correctIndex: 2, explanation: 'এসিডের স্বাদ টক হয় (যেমন লেবুর সাইট্রিক এসিড)।' },
  ],
}

export interface DemoCatalogChapter {
  name: string
  nameBn: string
  topics: string[]
}

export interface DemoCatalogSubject {
  name: string
  nameBn: string
  chapters: DemoCatalogChapter[]
}

/** Demo subject/chapter/topic catalogue used when no real curriculum data exists. */
export const DEMO_EXAM_CATALOG: DemoCatalogSubject[] = [
  {
    name: 'Mathematics',
    nameBn: 'গণিত',
    chapters: [
      {
        name: 'Demo: Number System',
        nameBn: 'ডেমো: সংখ্যা পদ্ধতি',
        topics: ['Demo: Binary Number System', 'Demo: Hexadecimal Number System'],
      },
      {
        name: 'Demo: Algebra Basics',
        nameBn: 'ডেমো: বীজগণিতের ধারণা',
        topics: ['Demo: Algebraic Expressions', 'Demo: Equations and Solutions'],
      },
    ],
  },
  {
    name: 'Physics',
    nameBn: 'পদার্থবিজ্ঞান',
    chapters: [
      {
        name: 'Demo: Physical Quantities and Measurement',
        nameBn: 'ডেমো: ভৌত রাশি ও পরিমাপ',
        topics: ['Demo: Fundamental and Derived Quantities', 'Demo: Units and Measurement Errors'],
      },
      {
        name: 'Demo: Motion',
        nameBn: 'ডেমো: গতি',
        topics: ['Demo: Distance and Displacement', 'Demo: Velocity and Acceleration'],
      },
    ],
  },
  {
    name: 'Chemistry',
    nameBn: 'রসায়ন',
    chapters: [
      {
        name: 'Demo: Matter and Its States',
        nameBn: 'ডেমো: পদার্থ ও তার অবস্থা',
        topics: ['Demo: States of Matter', 'Demo: Separation of Mixtures'],
      },
      {
        name: 'Demo: Atomic Structure',
        nameBn: 'ডেমো: পরমাণুর গঠন',
        topics: ['Demo: Atoms and Molecules', 'Demo: Electrons and Nucleus'],
      },
    ],
  },
]

export interface DemoExamResult {
  subjectName: string
  subjectNameBn: string
  chapterName: string
  topicName: string | null
  totalQuestions: number
  correct: number
  incorrect: number
  skipped: number
  percent: number
  timeTakenSec: number
  submittedAt: string
  review: {
    question: string
    options: string[]
    correctIndex: number
    yourIndex: number | null
    explanation: string
  }[]
}

const RESULT_KEY = 'prostuti:demo-exam-result:v1'

/** Demo results live only in this browser tab session — never sent anywhere. */
export function saveDemoExamResult(result: DemoExamResult): void {
  try {
    window.sessionStorage.setItem(RESULT_KEY, JSON.stringify(result))
  } catch {
    // Storage unavailable (private mode): the result screen will say so.
  }
}

export function loadDemoExamResult(): DemoExamResult | null {
  try {
    const raw = window.sessionStorage.getItem(RESULT_KEY)
    return raw ? (JSON.parse(raw) as DemoExamResult) : null
  } catch {
    return null
  }
}
