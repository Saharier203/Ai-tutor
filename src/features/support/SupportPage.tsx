import { useState, type FormEvent } from 'react'
import { ArrowRight, CheckCircle2, Clock, Mail, MessageCircle, MessageSquareWarning, Send } from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import FormAlert from '../../components/FormAlert'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatBanglaDate } from '../../utils/date'
import { readJson, writeJson } from '../../utils/storage'

const COMPLAINTS_KEY = 'demo-support-complaints'

interface DemoComplaint {
  id: string
  category: string
  subject: string
  message: string
  date: string
  status: string
}

const CATEGORIES = ['পরীক্ষার সমস্যা', 'অ্যাকাউন্ট সমস্যা', 'পেমেন্ট', 'অন্যান্য']

export default function SupportPage() {
  usePageTitle('সহায়তা | প্রস্তুতি')

  const [category, setCategory] = useState(CATEGORIES[0])
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [complaints, setComplaints] = useState<DemoComplaint[]>(
    () => readJson<DemoComplaint[]>(COMPLAINTS_KEY) ?? [],
  )

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (subject.trim().length < 3) {
      setFormError('বিষয় লিখুন (কমপক্ষে ৩ অক্ষর)।')
      return
    }
    if (message.trim().length < 10) {
      setFormError('সমস্যার বিবরণ লিখুন (কমপক্ষে ১০ অক্ষর)।')
      return
    }
    const complaint: DemoComplaint = {
      id: `demo-complaint-${Date.now()}`,
      category,
      subject: subject.trim(),
      message: message.trim(),
      date: new Date().toISOString().slice(0, 10),
      status: 'গৃহীত',
    }
    setComplaints((previous) => {
      const next = [complaint, ...previous]
      writeJson(COMPLAINTS_KEY, next)
      return next
    })
    setSubject('')
    setMessage('')
    setFormError('')
    setSubmitted(true)
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">সহায়তা</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          সাহায্য দরকার?
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          অ্যাকাউন্ট, অনবোর্ডিং বা পড়ার বিষয়ে সমস্যা হলে নিচের ফর্মটি পূরণ করুন
          অথবা ইমেইল করুন।
        </p>
      </div>

      <DemoPreviewBanner />

      <div className="grid gap-4 sm:grid-cols-2">
        <a
          href="#support-complaint"
          className="flex items-start gap-3 rounded-2xl border border-[#DCE3E8] bg-white p-5 transition-colors hover:border-[#08749D]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
            <MessageSquareWarning className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-[15px] font-bold text-[#181C1F]">
              অভিযোগ ফর্ম
              <ArrowRight className="h-4 w-4 text-[#08749D]" />
            </span>
            <span className="mt-1 block text-[13px] leading-5 text-[#4F5B62]">
              সমস্যার বিবরণ লিখে জমা দিন — তালিকায় দেখতে পাবেন।
            </span>
          </span>
        </a>
        <a
          href="mailto:hello@prostuti.app"
          className="flex items-start gap-3 rounded-2xl border border-[#DCE3E8] bg-white p-5 transition-colors hover:border-[#08749D]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
            <Mail className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-[15px] font-bold text-[#181C1F]">
              ইমেইল করুন
              <ArrowRight className="h-4 w-4 text-[#08749D]" />
            </span>
            <span className="mt-1 block text-[13px] leading-5 text-[#4F5B62]">
              জরুরি প্রয়োজনে hello@prostuti.app ঠিকানায় সরাসরি লিখুন।
            </span>
          </span>
        </a>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section id="support-complaint" className="scroll-mt-6 rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
              <MessageSquareWarning className="h-4.5 w-4.5" />
            </span>
            <h2 className="text-[16px] font-bold text-[#181C1F]">অভিযোগ জমা দিন</h2>
          </div>
          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            {formError && <FormAlert message={formError} />}
            {submitted && (
              <p className="flex items-center gap-2 rounded-lg border border-[#CDE8E1] bg-[#EFFAF6] px-3 py-2 text-[12px] font-medium text-[#157363]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                অভিযোগটি তালিকায় যোগ করা হয়েছে — কোথাও পাঠানো হয়নি।
              </p>
            )}

            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[#181C1F]">
                বিভাগ <span aria-hidden="true" className="text-[#B83B58]">*</span>
              </span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-lg border border-[#DCE3E8] bg-white px-3 py-2.5 text-[14px] outline-none focus:border-[#08749D]"
              >
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[#181C1F]">
                বিষয় <span aria-hidden="true" className="text-[#B83B58]">*</span>
              </span>
              <input
                value={subject}
                onChange={(event) => {
                  setSubject(event.target.value)
                  setSubmitted(false)
                }}
                placeholder="সংক্ষেপে সমস্যার বিষয় লিখুন…"
                className="w-full rounded-lg border border-[#DCE3E8] px-3 py-2.5 text-[14px] outline-none focus:border-[#08749D]"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[#181C1F]">
                সমস্যার বিবরণ <span aria-hidden="true" className="text-[#B83B58]">*</span>
              </span>
              <textarea
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value)
                  setSubmitted(false)
                }}
                rows={4}
                placeholder="কী সমস্যা হয়েছে বিস্তারিত লিখুন…"
                className="w-full rounded-lg border border-[#DCE3E8] px-3 py-2.5 text-[14px] outline-none focus:border-[#08749D]"
              />
            </label>

            <button type="submit" className="primary-button h-11 w-full px-4 sm:w-auto">
              <Send className="h-4 w-4" />
              অভিযোগ জমা দিন
            </button>
          </form>
        </section>

        <section id="support-email" className="scroll-mt-6 rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
              <Mail className="h-4.5 w-4.5" />
            </span>
            <h2 className="text-[16px] font-bold text-[#181C1F]">ইমেইলে যোগাযোগ করুন</h2>
          </div>
          <p className="mt-2 text-[13px] leading-6 text-[#4F5B62]">
            জরুরি প্রয়োজনে সরাসরি ইমেইল করুন — উত্তর ইমেইলেই পাবেন।
          </p>
          <a href="mailto:hello@prostuti.app" className="primary-button mt-4 h-11 w-fit px-4">
            <Mail className="h-4 w-4" />
            hello@prostuti.app
          </a>

          <h3 className="mt-6 flex items-center gap-2 text-[14px] font-bold text-[#181C1F]">
            <MessageCircle className="h-4 w-4 text-[#08749D]" />
            আগের অভিযোগসমূহ
            <span className="rounded-md bg-[#EFF7FC] px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-[#005A7C] ring-1 ring-[#DCE3E8]">
              {complaints.length}
            </span>
          </h3>
          {complaints.length === 0 ? (
            <p className="mt-2 text-[13px] text-[#4F5B62]">
              এখনো কোনো অভিযোগ জমা দেওয়া হয়নি। ফর্ম পূরণ করলে এখানে দেখা যাবে।
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {complaints.map((complaint) => {
                const isResolved =
                  complaint.status.includes('সম্পন্ন') || complaint.status.toLowerCase().includes('resolved')
                return (
                <li
                  key={complaint.id}
                  className="rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-3"
                >
                  <p className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-[#181C1F]">
                    {complaint.subject}
                    <span className="rounded bg-[#EFF7FC] px-1.5 py-0.5 text-[10px] font-bold text-[#005A7C] ring-1 ring-[#DCE3E8]">
                      {complaint.category}
                    </span>
                    <span
                      className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold ring-1 ring-[#DCE3E8] ${
                        isResolved ? 'bg-[#EFFAF6] text-[#157363]' : 'bg-[#FDF6E3] text-[#B7791F]'
                      }`}
                    >
                      {isResolved ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {complaint.status}
                    </span>
                  </p>
                  <p className="mt-1 text-[12px] leading-5 text-[#4F5B62]">{complaint.message}</p>
                  <p className="mt-1 text-[11px] text-[#4F5B62]">{formatBanglaDate(complaint.date)}</p>
                </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
