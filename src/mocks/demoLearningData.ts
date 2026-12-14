/**
 * FICTIONAL demo books for the labelled Learning Resources preview.
 * Hardcoded frontend data only (bookmarks/progress persist in this
 * browser's localStorage under demo-learning:* keys). Never presented
 * as real catalogue data — the page carries DemoPreviewBanner.
 */

export interface DemoBook {
  id: string
  titleBn: string
  titleEn: string
  subjectName: string
  subjectNameBn: string
  levelBn: string
  pages: number
  color: string
  /** Initial demo progress percent (shown until browser progress exists). */
  seedProgress: number
  chapters: string[]
}

export const DEMO_BOOKS: DemoBook[] = [
  {
    id: 'demo-book-math',
    titleBn: 'গণিত সংক্ষিপ্ত নোট',
    titleEn: 'Mathematics Short Notes',
    subjectName: 'Mathematics',
    subjectNameBn: 'গণিত',
    levelBn: 'SSC',
    pages: 120,
    color: '#145D54',
    seedProgress: 35,
    chapters: ['সংখ্যা পদ্ধতি', 'বীজগণিতের ধারণা', 'জ্যামিতির ভিত্তি'],
  },
  {
    id: 'demo-book-physics',
    titleBn: 'পদার্থবিজ্ঞান সূত্র ভাণ্ডার',
    titleEn: 'Physics Formula Handbook',
    subjectName: 'Physics',
    subjectNameBn: 'পদার্থবিজ্ঞান',
    levelBn: 'SSC',
    pages: 95,
    color: '#283B78',
    seedProgress: 0,
    chapters: ['ভৌত রাশি ও পরিমাপ', 'গতি', 'বল ও চাপ'],
  },
  {
    id: 'demo-book-chemistry',
    titleBn: 'রসায়ন দ্রুত রিভিশন',
    titleEn: 'Chemistry Quick Revision',
    subjectName: 'Chemistry',
    subjectNameBn: 'রসায়ন',
    levelBn: 'SSC',
    pages: 80,
    color: '#87394A',
    seedProgress: 60,
    chapters: ['পদার্থ ও তার অবস্থা', 'পরমাণুর গঠন', 'পর্যায় সারণি'],
  },
  {
    id: 'demo-book-bangla',
    titleBn: 'বাংলা ব্যাকরণ হ্যান্ডবুক',
    titleEn: 'Bangla Grammar Handbook',
    subjectName: 'Bangla',
    subjectNameBn: 'বাংলা',
    levelBn: 'SSC',
    pages: 180,
    color: '#08749D',
    seedProgress: 0,
    chapters: ['বর্ণ ও ধ্বনি', 'শব্দ গঠন', 'বাক্য গঠন'],
  },
  {
    id: 'demo-book-english',
    titleBn: 'English Grammar Essentials',
    titleEn: 'English Grammar Essentials',
    subjectName: 'English',
    subjectNameBn: 'ইংরেজি',
    levelBn: 'HSC',
    pages: 140,
    color: '#274E6B',
    seedProgress: 15,
    chapters: ['Parts of Speech', 'Tenses', 'Sentence Correction'],
  },
  {
    id: 'demo-book-ict',
    titleBn: 'ICT অধ্যায়ভিত্তিক নোট',
    titleEn: 'ICT Chapter Notes',
    subjectName: 'ICT',
    subjectNameBn: 'তথ্য প্রযুক্তি',
    levelBn: 'HSC',
    pages: 110,
    color: '#005A7C',
    seedProgress: 0,
    chapters: ['সংখ্যা পদ্ধতি ও লজিক গেট', 'ওয়েব ডিজাইন', 'প্রোগ্রামিং ভাষা'],
  },
]
