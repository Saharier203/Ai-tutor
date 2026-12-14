import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  GraduationCap,
  Menu,
  MessageCircleQuestion,
  MonitorPlay,
  Send,
  Sparkles,
  Target,
  TrendingUp,
  X,
  BatteryFull,
  Sun,
  Wifi,
} from 'lucide-react'

const subjectCards = [
  {
    name: 'বাংলা',
    subtitle: 'গদ্য, পদ্য, ব্যাকরণ',
    description: 'সাহিত্যের ভাব আর ব্যাকরণের বুনিয়াদ—সহজ ভাষায়।',
    icon: BookOpen,
    iconBg: '#FDF2F4',
    iconColor: '#B83B58',
  },
  {
    name: 'ইংরেজি',
    subtitle: 'Learn a little, Grow a lot.',
    description: 'Grammar থেকে communication—চর্চা হোক প্রতিদিন।',
    icon: GraduationCap,
    iconBg: '#EFFAF6',
    iconColor: '#157363',
  },
  {
    name: 'তথ্য ও যোগাযোগ প্রযুক্তি',
    subtitle: 'প্রযুক্তি এবার জমে যাক',
    description: 'সংখ্যা পদ্ধতি, কোড আর লজিক—জটিলতার জট খুলুন।',
    icon: MonitorPlay,
    iconBg: '#EFF7FC',
    iconColor: '#08749D',
  },
]

const features = [
  { icon: CalendarDays, title: 'আজ কী পড়বেন? জানা থাকুক।', text: 'পরীক্ষার দিন আর আপনার সময় ধরে সাজানো বাস্তব শিডিউল।' },
  { icon: BookOpen, title: 'বুঝে পড়ুন, মনে রাখুন', text: 'সহজ, সরল উদাহরণ আর ছোট ছোট ধাপ—একটি টপিক একবার।' },
  { icon: ClipboardCheck, title: 'পরীক্ষার আগেই পরীক্ষা', text: 'বোর্ডের মতো MCQ ও সৃজনশীল অনুশীলনে বুঝে নিন প্রস্তুতি।' },
  { icon: MessageCircleQuestion, title: 'প্রশ্ন থেকে যাবেন না', text: 'AI টিউটরের কাছে প্রশ্ন করুন। বুঝে নিন ধাপে ধাপে।' },
  { icon: AudioLines, title: 'কানে শুনেও শেখা যায়', text: 'টপিকের সারাংশ শুনে নিন। সর বাঁধুক পুরো চ্যাপ্টারটি।' },
  { icon: Sparkles, title: 'যা শিখলেন, ভুলবেন না', text: 'ঠিক সময়ে স্মরণ করে রিভিশন, দীর্ঘদিন মনে রাখার অভ্যাস।' },
  { icon: CircleHelp, title: 'ভুলই হোক শেখার পথ', text: 'কোথায় ভুল হলো, কেন হলো—ব্যাখ্যা থাকুক ভুলের পাশেই।' },
  { icon: TrendingUp, title: 'উন্নতি চোখেই দেখুন', text: 'পড়ার সময়, পরীক্ষার ফল আর নিজের অগ্রগতি—এক জায়গায়।' },
]

const faqs = [
  ['প্রস্তুতি কার জন্য?', 'প্রস্তুতি ক্লাস ৬ থেকে HSC পর্যন্ত শিক্ষার্থীদের জন্য তৈরি একটি বোর্ডনির্ভর শেখার প্ল্যাটফর্ম।'],
  ['ফ্রি শুরু করতে কী লাগবে?', 'শুধু একটি নাম, ক্লাস এবং শেখার লক্ষ্য। শুরুতেই ক্রেডিট কার্ডের প্রয়োজন নেই।'],
  ['আমার পরীক্ষার ফল কীভাবে হিসাব হয়?', 'অনুশীলনের উত্তর মিলিয়ে ফল, ভুলের কারণ এবং পরের কাজের পরামর্শ তৈরি হবে।'],
  ['এক্সাম শর্ট বই কি ডাউনলোড করা যাবে?', 'পড়ার অভ্যাস ও ডিভাইস অনুযায়ী এই সুবিধাটি পর্যায়ক্রমে চালু হবে।'],
  ['অভিভাবক কি আমার সবকিছু দেখতে পাবেন?', 'শিক্ষার্থীর সম্মতিতে শেখার অগ্রগতি ও সময়ের সারাংশ ভাগ করা যাবে।'],
  ['মোবাইলে ব্যবহার করা যাবে?', 'হ্যাঁ। মোবাইল, ট্যাবলেট এবং ডেস্কটপে অভিজ্ঞতাটি একইভাবে চলবে।'],
]

const books = [
  { title: 'বাংলা', subtitle: 'বাংলা: ভাষা ও সাহিত্য', color: '#87394A', mark: 'অ', label: 'এক্সাম শর্ট রিভিশন' },
  { title: 'English', subtitle: 'English: Grammar Essentials', color: '#145D54', mark: 'Aa', label: 'Exam Short Revision' },
  { title: 'তথ্য ও যোগাযোগ প্রযুক্তি', subtitle: 'ICT: সংখ্যা পদ্ধতি ও কোড', color: '#283B78', mark: '{}', label: 'এক্সাম শর্ট রিভিশন' },
]

function Brand() {
  return (
    <a href="#top" className="flex items-center gap-3" aria-label="প্রস্তুতি হোম">
      <span className="flex h-12 w-14 items-center justify-center rounded-xl bg-[#08749D]">
        <BookOpen className="h-5 w-5 text-white" strokeWidth={2.2} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-semibold text-[#181C1F]">প্রস্তুতি</span>
        <span className="mt-1 text-[12px] font-medium text-[#4F5B62]">শিখো বুঝে, এগিয়ে যাও</span>
      </span>
    </a>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-50 h-[75px] border-b border-[#DCE3E8] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-[1152px] items-center justify-between px-5 lg:px-6">
        <Brand />
        <nav className="hidden items-center gap-8 lg:flex" aria-label="প্রধান নেভিগেশন">
          <a className="nav-link" href="#subjects">আমাদের বিষয়</a>
          <a className="nav-link" href="#features">কীভাবে শিখবেন</a>
          <a className="nav-link" href="#books">এক্সাম শর্ট বই</a>
          <a className="nav-link" href="#faq">প্রশ্নসমূহ</a>
        </nav>
        <div className="hidden items-center gap-4 lg:flex">
          <Link to="/login" className="nav-link">লগ ইন</Link>
          <Link to="/register" className="primary-button h-[46px] px-5">ফ্রি শুরু করুন</Link>
        </div>
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#DCE3E8] lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-navigation" className="absolute left-0 top-[74px] w-full border-b border-[#DCE3E8] bg-white px-5 py-5 shadow-sm lg:hidden" aria-label="মোবাইল নেভিগেশন">
          <div className="mx-auto flex max-w-[1152px] flex-col gap-1">
            <a className="mobile-nav-link" href="#subjects" onClick={close}>আমাদের বিষয়</a>
            <a className="mobile-nav-link" href="#features" onClick={close}>কীভাবে শিখবেন</a>
            <a className="mobile-nav-link" href="#books" onClick={close}>এক্সাম শর্ট বই</a>
            <a className="mobile-nav-link" href="#faq" onClick={close}>প্রশ্নসমূহ</a>
            <Link className="mobile-nav-link" to="/login" onClick={close}>লগ ইন</Link>
            <Link className="primary-button mt-3 h-[46px]" to="/register" onClick={close}>ফ্রি শুরু করুন</Link>
          </div>
        </nav>
      )}
    </header>
  )
}

function AppPreview() {
  return (
    <div className="mx-auto w-full max-w-[536px] py-4 xl:py-0">
      <div className="hero-preview-stage">
        <div className="hero-preview-art">
      <div className="absolute left-[-18px] top-[88px] z-20 flex rotate-[-2deg] items-center gap-2 rounded-xl border border-[#DCE3E8] bg-white px-4 py-2 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.10),0_4px_6px_-4px_rgba(0,0,0,0.10)]">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFFAF6]"><Check className="h-4 w-4 text-[#157363]" /></span>
        <span><strong className="block text-[13px]">একটু একটু করেই, অনেকটা!</strong><small className="block text-[12px] text-[#4F5B62]">আপনার শেখার সাথী প্রস্তুতি</small></span>
      </div>
      <div className="absolute bottom-[34px] right-[-18px] z-20 flex rotate-[1deg] items-center gap-2 rounded-xl border border-[#DCE3E8] bg-white px-4 py-2 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.10),0_4px_6px_-4px_rgba(0,0,0,0.10)]">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFF7FC]"><MessageCircleQuestion className="h-4 w-4 text-[#08749D]" /></span>
        <span><strong className="block text-[13px]">প্রশ্ন করতে দ্বিধা কেন?</strong><small className="block text-[12px] text-[#4F5B62]">বোঝার জন্য পাশে AI টিউটর</small></span>
      </div>
      <div className="relative mx-auto flex h-[560px] w-[520px] items-center justify-center">
        <div className="flex h-[500px] w-[500px] items-center justify-center rounded-full border border-[rgba(8,116,157,0.20)] bg-[rgba(227,243,255,0.70)]">
          <div className="h-[410px] w-[438px] rounded-full border border-[rgba(8,116,157,0.35)] bg-[rgba(128,208,253,0.25)]" />
        </div>
        <div className="absolute left-1/2 top-1/2 flex h-[544px] w-[274px] -translate-x-1/2 -translate-y-1/2 rotate-[3deg] flex-col justify-between overflow-hidden rounded-[40px] border-[7px] border-[#181C1F] bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]">
          <div className="relative flex h-8 items-center justify-between px-6">
            <span className="text-[12px] font-medium">৯:৪১</span>
            <div className="flex items-center gap-1 text-[#181C1F]"><Wifi className="h-3.5 w-3.5" /><BatteryFull className="h-3.5 w-3.5" /></div>
            <div className="absolute left-1/2 top-[7px] flex h-6 w-[96px] -translate-x-1/2 items-center justify-center rounded-b-[16px] bg-[#181C1F]"><span className="h-[5px] w-8 rounded-full bg-white/40" /><span className="ml-1 h-2 w-2 rounded-full bg-[#005A7C]/60" /></div>
          </div>
          <div className="flex flex-1 flex-col gap-3 px-3.5 pb-2 pt-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="flex h-[21px] w-[21px] items-center justify-center rounded-md bg-[#08749D]"><BookOpen className="h-3.5 w-3.5 text-white" /></span>
                <span className="text-[17px] font-semibold">প্রস্তুতি</span>
              </div>
              <span className="flex h-[25px] w-[25px] items-center justify-center rounded-full bg-[#FFEEDF] text-[12px] font-medium text-[#663E00]">অ</span>
            </div>
            <div>
              <p className="text-[13px] text-[#4F5B62]">আপনার শেখার ছোট্ট সঙ্গী</p>
              <p className="mt-1 flex items-center gap-1 text-[17px] font-semibold">সুপ্রভাত <Sun className="h-4 w-4 text-[#784A00]" /></p>
            </div>
            <div className="rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-3">
              <p className="flex items-center gap-1 text-[12px] font-medium text-[#08749D]"><Target className="h-3.5 w-3.5" />আজকের মিশন</p>
              <p className="mt-2 text-[17px] font-semibold">একটু পড়া, একটু এগোনো।</p>
              <p className="text-[13px] text-[#4F5B62]">নতুন রুটিন দিন নিজেকে যাচাই করুন</p>
              <div className="mt-2 h-4 overflow-hidden rounded-full bg-[#E6E8EC]"><div className="h-[10px] w-[82px] rounded-full bg-[#08749D]" /></div>
              <div className="mt-2 flex items-center justify-between"><span className="text-[13px] text-[#4F5B62]">২/৫টি সম্পন্ন</span><span className="rounded-md bg-[#08749D] px-3 py-1 text-[12px] font-medium text-white">নতুন শুরু করি</span></div>
            </div>
            <div className="flex items-center justify-between"><span className="text-[13px] font-semibold">আজ কী শিখব?</span><span className="text-[12px] font-medium text-[#08749D]">শিডিউল</span></div>
            <div className="space-y-2">
              {[
                { icon: MonitorPlay, title: 'সংখ্যা পদ্ধতির বেসিক', meta: 'ICT · ১০ মিনিট', bg: 'bg-[#EFF7FC]', color: 'text-[#08749D]', done: true },
                { icon: BookOpen, title: 'আজকের ফ্ল্যাশ কার্ড', meta: 'ইংরেজি · ১০ মিনিট', bg: 'bg-[#EFFAF6]', color: 'text-[#157363]', done: false },
                { icon: ClipboardCheck, title: 'একটু MCQ অনুশীলন', meta: 'বাংলা · ১০ মিনিট', bg: 'bg-[#FDF2F4]', color: 'text-[#B83B58]', done: false },
              ].map((task) => {
                const Icon = task.icon
                return (
                  <div key={task.title} className="flex items-center justify-between border border-[#DCE3E8] px-2 py-2">
                    <div className="flex items-center gap-2">
                      <span className={`flex h-[29px] w-[29px] items-center justify-center rounded-md ${task.bg}`}><Icon className={`h-4 w-4 ${task.color}`} /></span>
                      <span><strong className="block text-[12px] leading-4">{task.title}</strong><small className="block text-[13px] leading-5 text-[#4F5B62]">{task.meta}</small></span>
                    </div>
                    {task.done ? <Check className="h-4 w-4 text-[#157363]" /> : <span className="h-4 w-4 rounded-full border border-[#DCE3E8]" />}
                  </div>
                )
              })}
            </div>
          </div>
          <div className="grid h-[56px] grid-cols-3 border-t border-[#DCE3E8] bg-white px-4 pt-2 text-center">
            <div className="flex flex-col items-center text-[12px] font-medium text-[#08749D]"><BookOpen className="h-4 w-4" />পড়া</div>
            <div className="flex flex-col items-center text-[12px] font-medium text-[#4F5B62]"><ClipboardCheck className="h-4 w-4" />পরীক্ষা</div>
            <div className="flex flex-col items-center text-[12px] font-medium text-[#4F5B62]"><MessageCircleQuestion className="h-4 w-4" />AI টিউটর</div>
          </div>
        </div>
      </div>
        </div>
      </div>
      <p className="mt-4 text-center text-[13px] text-[#4F5B62]">অ্যাপের নমুনা ইন্টারফেস</p>
    </div>
  )
}

function Hero() {
  const batches = ['ক্লাস ৬', 'SSC', 'HSC', 'অনার্স']
  const [selectedBatch, setSelectedBatch] = useState('HSC')
  return (
    <section id="top" className="hero-gradient overflow-hidden">
      <div className="mx-auto grid max-w-[1152px] items-center gap-6 px-5 py-16 xl:min-h-[832px] xl:grid-cols-[572px_536px] xl:px-6 xl:py-10">
        <div className="relative max-w-[572px] xl:min-h-[644px] xl:pt-5">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#08749D]"><span className="h-2 w-2 rounded-full bg-[#08749D]" />আপনার হাতে আছে, প্রতিদিন</div>
          <h1 className="mt-8 text-[44px] font-bold leading-[1.08] text-[#181C1F] sm:text-[56px] xl:mt-12 xl:text-[64px] xl:leading-[62px]">
            প্রস্তুতি হোক স্মার্ট,<br />পরীক্ষা হোক<br /><span className="hero-underline relative inline-block text-[#026AA1]">নিশ্চিন্ত।</span>
          </h1>
          <p className="mt-7 max-w-[530px] text-[17px] leading-7 text-[#4F5B62] xl:mt-9">
            কী পড়বেন, কীভাবে শিখবেন, কতটা এগোলেন—সব এক জায়গায়। নিজের গতিতে পড়ুন,<br className="hidden sm:block" />বুঝুন, আত্মবিশ্বাস নিয়ে এগিয়ে যান।
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/register" className="primary-button h-[52px] px-6">ফ্রি শুরু করুন</Link>
            <a href="#app-preview" className="secondary-button h-[52px] px-6"><MonitorPlay className="h-[18px] w-[18px]" />ডেমো ঘুরে দেখুন</a>
          </div>
          <div className="mt-6 flex flex-wrap gap-6 text-[13px] text-[#4F5B62]">
            <span className="flex items-center gap-1"><Check className="h-4 w-4 text-[#157363]" />ক্রেডিট কার্ড লাগবে না</span>
            <span className="flex items-center gap-1"><Check className="h-4 w-4 text-[#08749D]" />শেখা শুরু হোক আজই</span>
          </div>
          <div className="mt-12 border-t border-[#DCE3E8] pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] text-[#4F5B62]">ব্যাচটি পড়ুন:</span>
              {batches.map((batch) => (
                <button key={batch} type="button" aria-pressed={batch === selectedBatch} className={`batch-chip ${batch === selectedBatch ? 'batch-chip-active' : ''}`} onClick={() => { setSelectedBatch(batch); document.getElementById('subjects')?.scrollIntoView({ behavior: 'smooth' }) }}>{batch}</button>
              ))}
            </div>
            <p className="mt-3 text-[13px] text-[#4F5B62]">{selectedBatch} বাংলা, ইংরেজি ও ICT নিয়ে কাজ শুরু করুন।</p>
          </div>
        </div>
        <div id="app-preview"><AppPreview /></div>
      </div>
    </section>
  )
}

function TrustStrip() {
  const items = [
    { icon: GraduationCap, text: 'বাংলাদেশ বোর্ড সেরা' },
    { icon: CalendarDays, text: 'নিজের মতো শিডিউল' },
    { icon: Check, text: 'চাপ কম, আত্মবিশ্বাস বেশি' },
    { icon: BookOpen, text: 'বোর্ডনির্ভর পুরো প্রস্তুতি' },
  ]
  return (
    <section className="border-y border-[#DCE3E8] bg-white">
      <div className="mx-auto grid max-w-[1152px] grid-cols-2 gap-5 px-5 py-6 sm:grid-cols-4 lg:px-6">
        {items.map(({ icon: Icon, text }) => (
          <div key={text} className="flex items-center gap-2 text-[13px] font-semibold text-[#4F5B62]"><Icon className="h-5 w-5 shrink-0 text-[#08749D]" />{text}</div>
        ))}
      </div>
    </section>
  )
}

function Subjects() {
  return (
    <section id="subjects" className="bg-white py-10 sm:py-14 lg:py-20">
      <div className="mx-auto max-w-[1152px] px-5 lg:px-6">
        <div className="mb-7 sm:mb-10 lg:mb-12">
          <p className="eyebrow">আপনার পড়ার টেবিল</p>
          <h2 className="section-title mt-2">ছোট্ট শুরু.<br />বড় স্বপ্নের প্রস্তুতি।</h2>
          <p className="mt-5 max-w-[530px] text-[15px] leading-6 text-[#4F5B62]">বাংলা, ইংরেজি ও ICT-এর বাছাই করা নতুন টপিক দিয়ে শুরু করুন। ধীরে ধীরে নিজের শেখার ছন্দ খুঁজে নিন।</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
          {subjectCards.map((subject) => {
            const Icon = subject.icon
            return (
              <article key={subject.name} className="flex flex-col justify-between rounded-xl border border-[#DCE3E8] p-3 sm:min-h-[260px] sm:rounded-2xl sm:p-5 lg:p-6">
                <div>
                  <div className="flex items-start justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full sm:h-11 sm:w-11" style={{ background: subject.iconBg }}><Icon className="h-4 w-4 sm:h-[22px] sm:w-[22px]" style={{ color: subject.iconColor }} /></span>
                    <span className="rounded-md bg-[#F1F4F7] px-2 py-0.5 text-[10px] text-[#4F5B62] sm:px-3 sm:py-1 sm:text-[12px]">HSC</span>
                  </div>
                  <h3 className="mt-3 text-[15px] font-bold leading-5 text-[#181C1F] sm:mt-5 sm:text-[20px] sm:leading-7">{subject.name}</h3>
                  <p className="mt-1 hidden text-[13px] leading-5 text-[#4F5B62] sm:block">{subject.subtitle}</p>
                  <p className="mt-2 hidden text-[15px] leading-6 text-[#4F5B62] sm:block">{subject.description}</p>
                </div>
                <button type="button" aria-label={`${subject.name} নমুনা টপিক দেখুন`} className="mt-2 flex items-center justify-end border-t border-[#DCE3E8] pt-2 text-left text-[11px] font-semibold leading-4 text-[#08749D] sm:mt-5 sm:justify-between sm:pt-4 sm:text-[13px] sm:leading-5" onClick={() => document.getElementById('onboarding')?.scrollIntoView({ behavior: 'smooth' })}>
                  <span className="hidden sm:inline">নমুনা টপিকগুলো পড়ুন</span><ArrowRight className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]" />
                </button>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Features() {
  return (
    <section id="features" className="bg-[#F7F9FD] py-10 sm:py-14 lg:py-20">
      <div className="mx-auto max-w-[1152px] px-5 lg:px-6">
        <div className="mx-auto max-w-[672px] text-center">
          <p className="eyebrow">গড়ার পুরো পথ, আপনার পাশে</p>
          <h2 className="section-title mt-2">শুধু পড়া নয়.<br />প্রস্তুতির সবকিছু।</h2>
          <p className="mt-4 text-[15px] leading-6 text-[#4F5B62]">একই সাথে পড়া, অনুশীলন, ভুল থেকে শেখা আর এগিয়ে যাওয়ার হিসাব।</p>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-5 sm:mt-12 sm:gap-x-8 sm:gap-y-8 lg:gap-x-12">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex flex-col gap-2 sm:flex-row sm:gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE3E8] bg-white sm:h-10 sm:w-10"><Icon className="h-4 w-4 text-[#08749D] sm:h-5 sm:w-5" /></span>
              <div><h3 className="text-[14px] font-semibold leading-5 sm:text-[17px] sm:leading-6">{title}</h3><p className="mt-1 hidden text-[13px] leading-5 text-[#4F5B62] sm:block">{text}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Onboarding() {
  const steps = [
    { icon: Target, title: 'আপনার লক্ষ্যটা জানান', text: 'কোন ক্লাসে পড়েন, পরীক্ষা কবে, দিনে কতটুকু সময়—শুধু এটুকুই।' },
    { icon: CalendarDays, title: 'পেয়ে যান নিজের শিডিউল', text: 'আপনার সময় আর লক্ষ্যের হিসাবে আজকের কাজ সাজানো থাকবে।' },
    { icon: TrendingUp, title: 'পড়ুন, যাচাই করুন, এগিয়ে যান।', text: 'টপিক পড়ে অনুশীলন, ভুলের ব্যাখ্যা আর অগ্রগতির পরিষ্কার ছবি।' },
  ]
  return (
    <section id="onboarding" className="bg-white py-16 lg:py-20">
      <div className="mx-auto grid max-w-[1152px] items-center gap-12 px-5 lg:grid-cols-2 lg:px-6">
        <div>
          <p className="eyebrow">শুরুটা সহজ হোক</p>
          <h2 className="section-title mt-3">আপনার জন্য সাজানো.<br />আপনার গতিতে শেখা।</h2>
          <p className="mt-4 text-[15px] leading-6 text-[#4F5B62]">বড় পরিকল্পনা নয়, আজকের ছোট্ট কাজটি দিয়েই শুরু।</p>
          <Link to="/register" className="primary-button mt-6 h-[48px] px-6">আমার প্রস্তুতি সাজাই</Link>
        </div>
        <div className="space-y-4">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <div key={title} className="flex items-start gap-4 rounded-2xl border border-[#DCE3E8] bg-[#F7F9FD] p-5 sm:p-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DCE3E8] bg-white">
                {index === 0 ? <Icon className="h-5 w-5 text-[#08749D]" /> : index === 1 ? <Icon className="h-5 w-5 text-[#08749D]" /> : <Icon className="h-5 w-5 text-[#08749D]" />}
              </span>
              <div><h3 className="text-[15px] font-semibold leading-5 sm:text-[17px] sm:leading-6">{title}</h3><p className="mt-1 hidden text-[13px] leading-5 text-[#4F5B62] sm:block">{text}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function TutorPreview() {
  const [sent, setSent] = useState(false)
  return (
    <section className="bg-[#F7F9FD] py-16 lg:py-20">
      <div className="mx-auto grid max-w-[1152px] items-center gap-12 px-5 lg:grid-cols-2 lg:px-6">
        <div className="overflow-hidden rounded-3xl border border-[#DCE3E8] bg-white shadow-[0_4px_18px_-10px_rgba(24,28,31,0.35)]">
          <div className="flex items-center justify-between border-b border-[#DCE3E8] px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF7FC]"><Sparkles className="h-5 w-5 text-[#08749D]" /></span>
              <div><p className="text-[17px] font-semibold">আপনার AI টিউটর</p><p className="text-[13px] text-[#4F5B62]">একটি নতুন কথোপকথন</p></div>
            </div>
            <span className="rounded-md bg-[#E3F3FF] px-3 py-1 text-[12px] text-[#004C69]">ICT</span>
          </div>
          <div className="space-y-4 bg-[#F7F9FD] p-5 sm:p-6">
            <div className="ml-auto max-w-[320px] rounded-2xl bg-[#08749D] px-4 py-2 text-[15px] leading-6 text-white">বাইনারিতে ১০ মানে কি হবে?</div>
            <div className="rounded-2xl border border-[#DCE3E8] bg-white p-4">
              <p className="flex items-center gap-1 text-[13px] font-semibold text-[#08749D]"><Sparkles className="h-4 w-4" />ধাপে ধাপে একটি সহজ উদাহরণ দেখুন:</p>
              <p className="mt-2 text-[13px] leading-5 text-[#4F5B62]">দশমিক পদ্ধতিতে ভিত্তি ১০, কিন্তু বাইনারিতে ভিত্তি ২। তাই বাইনারি ১০১০ =</p>
              <code className="mt-3 block rounded-md bg-[#F1F4F7] px-4 py-2 text-[13px] text-[#181C1F]">1×2³ + 0×2² + 1×2¹ + 0×2⁰ = 10</code>
              <p className="mt-3 text-[12px] font-medium text-[#08749D]">নমুনা পাঠ: সংখ্যা পদ্ধতি</p>
            </div>
            {sent && <div className="ml-auto max-w-[320px] rounded-2xl bg-[#08749D] px-4 py-2 text-[15px] leading-6 text-white">আরেকটি উদাহরণ দেখতে চাই।</div>}
          </div>
          <form className="flex items-center justify-between gap-3 border-t border-[#DCE3E8] bg-white px-5 py-3" onSubmit={(event) => { event.preventDefault(); setSent(true) }}>
            <label className="sr-only" htmlFor="tutor-question">AI টিউটরকে প্রশ্ন করুন</label>
            <input id="tutor-question" className="min-w-0 flex-1 text-[13px] outline-none" placeholder="আরেকটি উদাহরণ দেখি..." />
            <button type="submit" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F1F4F7]" aria-label="প্রশ্ন পাঠান"><Send className="h-4 w-4 text-[#4F5B62]" /></button>
          </form>
        </div>
        <div>
          <p className="eyebrow">প্রশ্ন করুন, শিখুন</p>
          <h2 className="section-title mt-3">একেবারে না বুঝলে?<br />আবার বুঝিয়ে দেবে।</h2>
          <p className="mt-5 max-w-[530px] text-[15px] leading-6 text-[#4F5B62]">পড়ার সময় আটকে গেলে সাহায্য নিন। সরাসরি উত্তর মুখস্থ নয়—ধাপে ধাপে বোঝা আর নিজের চিন্তা করার অভ্যাস।</p>
          <ul className="mt-5 space-y-2 text-[15px] text-[#181C1F]">
            <li className="flex items-center gap-2"><Check className="h-[18px] w-[18px] text-[#08749D]" />সহজ ব্যাখ্যা, জীবনের উদাহরণ দিয়ে</li>
            <li className="flex items-center gap-2"><Check className="h-[18px] w-[18px] text-[#08749D]" />একাধারে নয়, টপিকের সাথে মিলিয়ে</li>
            <li className="flex items-center gap-2"><Check className="h-[18px] w-[18px] text-[#08749D]" />উত্তরের সাথে শেখার উৎস</li>
          </ul>
          <button type="button" className="primary-button mt-6 h-[48px] px-6" onClick={() => document.getElementById('tutor-question')?.focus()}>টিউটরের ডেমো দেখুন</button>
          <p className="mt-3 text-[13px] text-[#4F5B62]">এখানে নমুনা উত্তর দেখানো হয়েছে। লাইভ AI সংযোগ প্রয়োজন।</p>
        </div>
      </div>
    </section>
  )
}

function ExamBooks() {
  return (
    <section id="books" className="bg-[#F2F9FF] py-10 sm:py-14 lg:py-20">
      <div className="mx-auto max-w-[1152px] px-5 lg:px-6">
        <div>
          <p className="eyebrow">শেষ মুহূর্তের ভালো বন্ধু</p>
          <h2 className="section-title mt-2">একবার চোখ বুলিয়ে.<br />আরেকটু আত্মবিশ্বাস।</h2>
          <p className="mt-5 text-[15px] leading-6 text-[#4F5B62]">মূল ধারণা, জরুরি সূত্র আর ছোট্ট অনুশীলন—এক্সাম শর্ট বইয়ে গুছিয়ে নিন রিভিশন।</p>
          <button type="button" className="mt-2 text-[13px] font-semibold text-[#08749D]" onClick={() => document.getElementById('book-cards')?.scrollIntoView({ behavior: 'smooth' })}>বইগুলো ঘুরে দেখুন</button>
        </div>
        <div id="book-cards" className="mt-7 grid grid-cols-2 gap-x-3 gap-y-5 sm:mt-10 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-3 lg:gap-8">
          {books.map((book) => (
            <article key={book.subtitle} className="book-preview mx-auto w-full max-w-[280px] text-center">
              <div className="book-preview-stage">
                <div className="book-preview-art">
                <div className="absolute left-2 top-2 h-[380px] w-[272px] rounded-r-xl border border-[#DCE3E8] bg-[#F1F4F7]" />
                <div className="relative flex h-[380px] w-[280px] overflow-hidden rounded-l-md rounded-r-xl text-white shadow-[0_18px_24px_-18px_rgba(24,28,31,0.45)]" style={{ background: book.color }}>
                  <div className="w-4 border-r border-white/20 bg-black/20" />
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between text-[12px]"><span>প্রস্তুতি</span><span className="rounded-md border border-white/20 bg-white/20 px-3 py-1">HSC</span></div>
                    <div className="flex flex-1 flex-col items-center justify-center py-5">
                      <p className="w-full text-left text-[12px] opacity-80">{book.label}</p>
                      <p className="mt-2 w-full text-left text-[36px] font-bold leading-[46px]">{book.title}</p>
                      <div className="mt-5 flex h-24 w-24 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[28px] font-bold">{book.mark}</div>
                    </div>
                    <div className="flex justify-between border-t border-white/20 pt-2 text-[12px] opacity-80"><span>এক নজরে মূল বিষয়গুলো</span><span>প্রস্তুতি সংস্করণ</span></div>
                  </div>
                </div>
                </div>
              </div>
              <h3 className="mt-2 hidden text-[17px] font-semibold leading-6 sm:mt-4 sm:block">{book.subtitle}</h3>
              <p className="mt-1 hidden text-[13px] text-[#4F5B62] sm:block">ফ্রি নমুনা রিডিং</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Feedback() {
  return (
    <section className="bg-[#F7F9FD] py-16 text-center lg:py-20">
      <div className="mx-auto max-w-[672px] px-5">
        <p className="text-[36px] font-bold leading-10 text-[#274E6B]">„</p>
        <h2 className="mt-2 text-[36px] font-bold leading-[46px] text-[#274E6B]">ভালো ফলের আগে,<br />ভালোভাবে বোঝা।</h2>
        <p className="mt-5 text-[15px] leading-6 text-[#4F5B62]">এই বিশ্বাস নিয়েই প্রস্তুতি তৈরি হচ্ছে। এটি আমাদের প্রথম চেষ্টা—আপনার অভিজ্ঞতাই একে আরও ভালো করে তুলবে।</p>
        <a href="mailto:hello@prostuti.app" className="mt-6 inline-flex h-[66px] items-center justify-center rounded-[15px] border border-[#61B7F4] bg-white px-6 text-[14px] font-semibold">আপনার মতামত দিন</a>
        <p className="mt-4 text-[13px] text-[#4F5B62]">শিক্ষার্থীদের জন্য তৈরি অভিজ্ঞতা এখনই শুরু।</p>
      </div>
    </section>
  )
}

function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  return (
    <section id="faq" className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-[1152px] px-5 lg:px-6">
        <div>
          <p className="eyebrow">প্রশ্ন রয়ে যাচ্ছে?</p>
          <h2 className="section-title mt-2">জেনে নিন,<br />নিশ্চিন্তে শুরু করুন।</h2>
          <p className="mt-5 text-[15px] text-[#4F5B62]">আরও কিছু জানতে চাইলে</p>
          <a href="mailto:hello@prostuti.app" className="mt-1 inline-block text-[13px] font-semibold text-[#08749D]">আমাদের লিখুন।</a>
        </div>
        <div className="mt-12 border-y border-[#DCE3E8]">
          {faqs.map(([question, answer], index) => {
            const open = openIndex === index
            return (
              <div key={question} className="border-t border-[#DCE3E8] first:border-t-0">
                <button type="button" className="flex w-full items-center justify-between gap-4 py-4 text-left" aria-expanded={open} onClick={() => setOpenIndex(open ? null : index)}>
                  <span className="text-[17px] font-semibold">{question}</span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-[#4F5B62] transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && <p className="pb-4 pr-10 text-[14px] leading-6 text-[#4F5B62]">{answer}</p>}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function CtaBand() {
  return (
    <section className="cta-gradient">
      <div className="mx-auto flex max-w-[1152px] flex-col items-start justify-between gap-6 px-5 py-10 sm:flex-row sm:items-center lg:px-6">
        <div className="text-white">
          <p className="text-[13px] font-semibold">আজকের একটু চর্চা, আগামীকালের আত্মবিশ্বাস।</p>
          <h2 className="mt-1 text-[32px] font-bold leading-[42px] sm:text-[36px]">আপনার প্রস্তুতি শুরু হোক আজই।</h2>
        </div>
        <Link to="/register" className="flex h-[68px] items-center justify-center rounded-lg bg-white px-6 text-[14px] font-semibold text-[#005A7C]">আমার প্রস্তুতি সাজাই</Link>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <div className="min-h-screen bg-white text-[#181C1F]">
      <Header />
      <main>
        <Hero />
        <TrustStrip />
        <Subjects />
        <Features />
        <Onboarding />
        <TutorPreview />
        <ExamBooks />
        <Feedback />
        <Faq />
        <CtaBand />
      </main>
    </div>
  )
}
