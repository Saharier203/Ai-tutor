/**
 * Demo content constants shared by seed-demo-student.ts and
 * cleanup-demo-data.ts. Everything here is fictional demo content for an
 * isolated test database only — never production data.
 *
 * Chapter/topic names carry a "Demo:" prefix so cleanup can scope deletions
 * precisely and reviewers can spot demo records in the test database.
 */

export const DEMO_STUDENT_EMAIL = 'ss@gmail.com';

export const DEMO_CLASS = {
  name: 'Class 9',
  nameBn: 'নবম শ্রেণি',
  order: 9,
} as const;

export const DEMO_VERSION = {
  name: 'NCTB 2026',
  nameBn: 'এনসিটিবি ২০২৬',
  order: 1,
} as const;

export interface DemoTopicSpec {
  name: string;
  nameBn: string;
  order: number;
}

export interface DemoChapterSpec {
  name: string;
  nameBn: string;
  order: number;
  topics: readonly DemoTopicSpec[];
}

export interface DemoSubjectSpec {
  name: string;
  nameBn: string;
  order: number;
  chapters: readonly DemoChapterSpec[];
}

export const DEMO_SUBJECTS: readonly DemoSubjectSpec[] = [
  {
    name: 'Mathematics',
    nameBn: 'গণিত',
    order: 1,
    chapters: [
      {
        name: 'Demo: Number System',
        nameBn: 'ডেমো: সংখ্যা পদ্ধতি',
        order: 1,
        topics: [
          { name: 'Demo: Binary Number System', nameBn: 'ডেমো: বাইনারি সংখ্যা পদ্ধতি', order: 1 },
          { name: 'Demo: Hexadecimal Number System', nameBn: 'ডেমো: হেক্সাডেসিমাল সংখ্যা পদ্ধতি', order: 2 },
        ],
      },
      {
        name: 'Demo: Algebra Basics',
        nameBn: 'ডেমো: বীজগণিতের ধারণা',
        order: 2,
        topics: [
          { name: 'Demo: Algebraic Expressions', nameBn: 'ডেমো: বীজগণিতীয় রাশি', order: 1 },
          { name: 'Demo: Equations and Solutions', nameBn: 'ডেমো: সমীকরণ ও সমাধান', order: 2 },
        ],
      },
    ],
  },
  {
    name: 'Physics',
    nameBn: 'পদার্থবিজ্ঞান',
    order: 2,
    chapters: [
      {
        name: 'Demo: Physical Quantities and Measurement',
        nameBn: 'ডেমো: ভৌত রাশি ও পরিমাপ',
        order: 1,
        topics: [
          { name: 'Demo: Fundamental and Derived Quantities', nameBn: 'ডেমো: মৌলিক ও লব্ধ রাশি', order: 1 },
          { name: 'Demo: Units and Measurement Errors', nameBn: 'ডেমো: একক ও পরিমাপের ত্রুটি', order: 2 },
        ],
      },
      {
        name: 'Demo: Motion',
        nameBn: 'ডেমো: গতি',
        order: 2,
        topics: [
          { name: 'Demo: Distance and Displacement', nameBn: 'ডেমো: দূরত্ব ও সরণ', order: 1 },
          { name: 'Demo: Velocity and Acceleration', nameBn: 'ডেমো: বেগ ও ত্বরণ', order: 2 },
        ],
      },
    ],
  },
  {
    name: 'Chemistry',
    nameBn: 'রসায়ন',
    order: 3,
    chapters: [
      {
        name: 'Demo: Matter and Its States',
        nameBn: 'ডেমো: পদার্থ ও তার অবস্থা',
        order: 1,
        topics: [
          { name: 'Demo: States of Matter', nameBn: 'ডেমো: পদার্থের অবস্থা', order: 1 },
          { name: 'Demo: Separation of Mixtures', nameBn: 'ডেমো: মিশ্রণ পৃথকীকরণ', order: 2 },
        ],
      },
      {
        name: 'Demo: Atomic Structure',
        nameBn: 'ডেমো: পরমাণুর গঠন',
        order: 2,
        topics: [
          { name: 'Demo: Atoms and Molecules', nameBn: 'ডেমো: পরমাণু ও অণু', order: 1 },
          { name: 'Demo: Electrons and Nucleus', nameBn: 'ডেমো: ইলেকট্রন ও নিউক্লিয়াস', order: 2 },
        ],
      },
    ],
  },
];

/** Onboarding values applied to the demo student (only when untouched). */
export const DEMO_ONBOARDING = {
  goalIds: ['daily-habit', 'board-prep'],
  dailyMinutes: 60,
  examName: 'SSC পরীক্ষা',
  examYear: 2027,
  targetGpa: '5.00',
} as const;
