import { useRef, useState } from 'react'
import {
  CalendarDays,
  Check,
  ClipboardList,
  CreditCard,
  Crown,
  FileText,
  Layers,
  Loader2,
  Receipt,
  Smartphone,
  Wallet,
  X,
  XCircle,
} from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import { ProgressRing, ScoreBar } from '../../components/studentViz'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatBanglaDate } from '../../utils/date'

interface DemoPlan {
  id: 'free' | 'basic' | 'premium'
  nameBn: string
  priceLabel: string
  priceBdt: number
  tagline: string
  features: string[]
}

const PLANS: DemoPlan[] = [
  {
    id: 'free',
    nameBn: 'ফ্রি',
    priceLabel: '৳০',
    priceBdt: 0,
    tagline: 'শুরু করার জন্য',
    features: ['সীমিত MCQ অনুশীলন', 'বিষয়ভিত্তিক পড়া', 'মৌলিক অগ্রগতি'],
  },
  {
    id: 'basic',
    nameBn: 'বেসিক',
    priceLabel: '৳১৯৯/মাস',
    priceBdt: 199,
    tagline: 'নিয়মিত অনুশীলনের জন্য',
    features: ['বেশি MCQ অনুশীলন', 'সব বই', 'বিস্তারিত অগ্রগতি'],
  },
  {
    id: 'premium',
    nameBn: 'প্রিমিয়াম',
    priceLabel: '৳৪৯৯/মাস',
    priceBdt: 499,
    tagline: 'সব সুবিধা একসাথে',
    features: ['সীমাহীন MCQ অনুশীলন', 'লিখিত মূল্যায়ন ক্রেডিট', 'AI মতামত', 'অগ্রাধিকার সহায়তা'],
  },
]

interface DemoPayment {
  id: string
  planNameBn: string
  amountLabel: string
  method: string
  date: string
  status: string
}

const INITIAL_HISTORY: DemoPayment[] = [
  {
    id: 'demo-txn-free-activation',
    planNameBn: 'ফ্রি প্ল্যান চালু',
    amountLabel: '৳০',
    method: '—',
    date: '2026-12-01',
    status: 'সম্পন্ন',
  },
]

const COMPARISON: { feature: string; free: string; basic: string; premium: string }[] = [
  { feature: 'MCQ অনুশীলন', free: 'সীমিত (সপ্তাহে ১০টি)', basic: 'বেশি (সপ্তাহে ৫০টি)', premium: 'সীমাহীন' },
  { feature: 'লিখিত গ্রেডিং ক্রেডিট', free: '০টি', basic: 'মাসে ২টি', premium: 'মাসে ১০টি' },
  { feature: 'অগ্রগতি বিশ্লেষণ', free: 'মৌলিক', basic: 'বিস্তারিত', premium: 'সবচেয়ে বিস্তারিত' },
  { feature: 'বিজ্ঞাপন', free: 'থাকবে', basic: 'থাকবে না', premium: 'থাকবে না' },
]

export default function SubscriptionPage() {
  usePageTitle('সাবস্ক্রিপশন | প্রস্তুতি')

  const [selectedPlan, setSelectedPlan] = useState<DemoPlan | null>(null)
  const [method, setMethod] = useState<'bkash' | 'card'>('bkash')
  const [payInput, setPayInput] = useState('')
  const [phase, setPhase] = useState<'idle' | 'processing' | 'success'>('idle')
  const [history, setHistory] = useState<DemoPayment[]>(INITIAL_HISTORY)
  const timeoutRef = useRef<number | null>(null)

  function openPlan(plan: DemoPlan) {
    setSelectedPlan(plan)
    setMethod('bkash')
    setPayInput('')
    setPhase('idle')
  }

  function closeModal() {
    if (phase === 'processing') return
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current)
    setSelectedPlan(null)
    setPhase('idle')
  }

  function handlePay() {
    if (!selectedPlan || phase !== 'idle') return
    setPhase('processing')
    timeoutRef.current = window.setTimeout(() => {
      const txnId = `demo-txn-${Date.now().toString().slice(-6)}`
      setHistory((previous) => [
        {
          id: txnId,
          planNameBn: `${selectedPlan.nameBn} প্ল্যান`,
          amountLabel: selectedPlan.priceLabel,
          method: method === 'bkash' ? 'বিকাশ' : 'কার্ড',
          date: new Date().toISOString().slice(0, 10),
          status: 'সম্পন্ন',
        },
        ...previous,
      ])
      setPhase('success')
    }, 1200)
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">সাবস্ক্রিপশন</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          আপনার প্ল্যান ও ব্যবহার
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          প্ল্যান, ব্যবহার ও পেমেন্ট ইতিহাসের প্রিভিউ এখানে দেখানো হচ্ছে।
        </p>
      </div>

      <DemoPreviewBanner />

      <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
            <Crown className="h-4.5 w-4.5" />
          </span>
          <h2 className="text-[16px] font-bold text-[#181C1F]">
            বর্তমান প্ল্যান: ফ্রি
          </h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                <CalendarDays className="h-4 w-4" />
              </span>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7A85]">মেয়াদ শেষ</p>
            </div>
            <p className="mt-2 text-[15px] font-semibold text-[#181C1F]">প্রযোজ্য নয় (ফ্রি)</p>
          </div>
          <div className="rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-4">
            <div className="flex items-center gap-3">
              <ProgressRing percent={40} size={56} label="MCQ ব্যবহার ৪০%" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                    <ClipboardList className="h-4 w-4" />
                  </span>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7A85]">MCQ ব্যবহার (এই সপ্তাহ)</p>
                </div>
                <p className="mt-1.5 text-[18px] font-bold tabular-nums leading-6 text-[#181C1F]">৪ / ১০টি</p>
              </div>
            </div>
            <div className="mt-3">
              <ScoreBar percent={40} />
            </div>
          </div>
          <div className="rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-4">
            <div className="flex items-center gap-3">
              <ProgressRing percent={0} size={56} label="লিখিত গ্রেডিং ক্রেডিট ০%" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                    <FileText className="h-4 w-4" />
                  </span>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7A85]">লিখিত গ্রেডিং ক্রেডিট</p>
                </div>
                <p className="mt-1.5 text-[18px] font-bold tabular-nums leading-6 text-[#181C1F]">০টি বাকি</p>
              </div>
            </div>
            <div className="mt-3">
              <ScoreBar percent={0} />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="plans-heading">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
            <Layers className="h-4.5 w-4.5" />
          </span>
          <h2 id="plans-heading" className="text-[20px] font-bold text-[#181C1F]">
            প্ল্যান বেছে নিন
          </h2>
        </div>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {PLANS.map((plan) => (
            <article
              key={plan.id}
              className={`rounded-2xl border bg-white p-5 ${
                plan.id === 'basic'
                  ? 'border-[#08749D] ring-1 ring-[#08749D]'
                  : 'border-[#DCE3E8]'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#181C1F]">{plan.nameBn}</h3>
                {plan.id === 'premium' && (
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                    <Crown className="h-4 w-4" />
                  </span>
                )}
                {plan.id === 'basic' && (
                  <span className="rounded-md bg-[#EFF7FC] px-2 py-0.5 text-[11px] font-bold text-[#005A7C] ring-1 ring-[#DCE3E8]">
                    জনপ্রিয়
                  </span>
                )}
              </div>
              <p className="mt-3 text-[26px] font-bold leading-8 tabular-nums text-[#181C1F]">{plan.priceLabel}</p>
              <p className="text-[12px] text-[#4F5B62]">{plan.tagline}</p>
              <ul className="mt-3 space-y-1.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-1.5 text-[13px] text-[#4F5B62]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#157363]" />
                    {feature}
                  </li>
                ))}
              </ul>
              {plan.id === 'free' ? (
                <button
                  type="button"
                  disabled
                  className="secondary-button mt-4 h-11 w-full cursor-not-allowed px-4 opacity-60"
                >
                  বর্তমান প্ল্যান
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openPlan(plan)}
                  className="primary-button mt-4 h-11 w-full px-4"
                >
                  আপগ্রেড করুন
                </button>
              )}
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="compare-heading"
        className="overflow-x-auto rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
            <Layers className="h-4.5 w-4.5" />
          </span>
          <h2 id="compare-heading" className="text-[16px] font-bold text-[#181C1F]">
            প্ল্যান তুলনা
          </h2>
        </div>
        <table className="mt-3 w-full min-w-[520px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#EEF1F4] text-[#4F5B62]">
              <th scope="col" className="py-2 pr-3 font-semibold">বৈশিষ্ট্য</th>
              <th scope="col" className="py-2 pr-3 font-semibold">ফ্রি</th>
              <th scope="col" className="py-2 pr-3 font-semibold">বেসিক</th>
              <th scope="col" className="py-2 font-semibold">প্রিমিয়াম</th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map((row) => (
              <tr key={row.feature} className="border-b border-[#F4F6F8] last:border-0">
                <th scope="row" className="py-2.5 pr-3 font-medium text-[#181C1F]">{row.feature}</th>
                <td className="py-2.5 pr-3 text-[#4F5B62]">{row.free}</td>
                <td className="py-2.5 pr-3 text-[#4F5B62]">{row.basic}</td>
                <td className="py-2.5 text-[#4F5B62]">{row.premium}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="payment-history-heading">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
            <Receipt className="h-4.5 w-4.5" />
          </span>
          <h2 id="payment-history-heading" className="text-[20px] font-bold text-[#181C1F]">
            পেমেন্ট ইতিহাস
          </h2>
        </div>
        <div className="mt-3 space-y-2">
          {history.map((payment) => (
            <div
              key={payment.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DCE3E8] bg-white px-4 py-3"
            >
              <div>
                <p className="text-[13px] font-semibold text-[#181C1F]">
                  {payment.planNameBn}
                  
                </p>
                <p className="text-[12px] text-[#4F5B62]">
                  {formatBanglaDate(payment.date)} · {payment.method}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[15px] font-bold tabular-nums text-[#181C1F]">{payment.amountLabel}</p>
                <p className="flex items-center justify-end gap-1 text-[11px] font-semibold text-[#157363]">
                  <Check className="h-3 w-3" />
                  {payment.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="পেমেন্ট"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                  <Wallet className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-[17px] font-bold text-[#181C1F]">
                    {selectedPlan.nameBn} প্ল্যান — {selectedPlan.priceLabel}
                  </h2>
                  <p className="mt-0.5 text-[12px] font-semibold text-[#B7791F]">
                    পেমেন্ট — কোনো প্রকৃত লেনদেন হবে না
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={phase === 'processing'}
                aria-label="বন্ধ করুন"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE3E8] text-[#4F5B62] disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {phase === 'success' ? (
              <div className="mt-5 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EFFAF6] ring-1 ring-[#DCE3E8]">
                  <Check className="h-7 w-7 text-[#157363]" strokeWidth={3} />
                </span>
                <p className="mt-2 text-[15px] font-bold text-[#181C1F]">
                  পেমেন্ট সম্পন্ন
                </p>
                <p className="mt-1 text-[13px] leading-6 text-[#4F5B62]">
                  কোনো টাকা কাটা হয়নি এবং প্ল্যান সক্রিয় করা হয়নি।
                  নিচের ইতিহাসে লেনদেনটি যোগ করা হয়েছে।
                </p>
                <button
                  type="button"
                  onClick={closeModal}
                  className="primary-button mt-4 h-11 w-full px-4"
                >
                  ঠিক আছে
                </button>
              </div>
            ) : (
              <>
                <fieldset className="mt-4">
                  <legend className="text-[13px] font-semibold text-[#181C1F]">পেমেন্ট মাধ্যম</legend>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setMethod('bkash')}
                      aria-pressed={method === 'bkash'}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-[13px] font-semibold transition-colors ${
                        method === 'bkash'
                          ? 'border-[#08749D] bg-[#EFF7FC] text-[#005A7C] ring-1 ring-[#08749D]'
                          : 'border-[#DCE3E8] bg-white text-[#4F5B62] hover:border-[#A9CADB]'
                      }`}
                    >
                      <Smartphone className="h-4 w-4 shrink-0" />
                      বিকাশ
                      {method === 'bkash' && <Check className="ml-auto h-4 w-4 shrink-0" strokeWidth={3} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMethod('card')}
                      aria-pressed={method === 'card'}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-[13px] font-semibold transition-colors ${
                        method === 'card'
                          ? 'border-[#08749D] bg-[#EFF7FC] text-[#005A7C] ring-1 ring-[#08749D]'
                          : 'border-[#DCE3E8] bg-white text-[#4F5B62] hover:border-[#A9CADB]'
                      }`}
                    >
                      <CreditCard className="h-4 w-4 shrink-0" />
                      কার্ড
                      {method === 'card' && <Check className="ml-auto h-4 w-4 shrink-0" strokeWidth={3} />}
                    </button>
                  </div>
                </fieldset>

                <label className="mt-4 block">
                  <span className="mb-1.5 block text-[13px] font-semibold text-[#181C1F]">
                    {method === 'bkash' ? 'বিকাশ নম্বর' : 'কার্ড নম্বর'}
                  </span>
                  <input
                    value={payInput}
                    onChange={(event) => setPayInput(event.target.value)}
                    placeholder={method === 'bkash' ? '01XXXXXXXXX' : '#### #### #### ####'}
                    inputMode={method === 'bkash' ? 'tel' : 'numeric'}
                    className="w-full rounded-lg border border-[#DCE3E8] px-3 py-2.5 text-[14px] outline-none focus:border-[#08749D]"
                  />
                  <span className="mt-1 block text-[11px] text-[#4F5B62]">
                    যেকোনো মান দিন — এটি কোথাও পাঠানো হয় না।
                  </span>
                </label>

                <button
                  type="button"
                  onClick={handlePay}
                  disabled={phase === 'processing' || payInput.trim() === ''}
                  className="primary-button mt-5 h-11 w-full px-4 disabled:opacity-40"
                >
                  {phase === 'processing' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      প্রক্রিয়াকরণ হচ্ছে…
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      {selectedPlan.priceLabel} পেমেন্ট করুন
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <p className="flex items-start gap-1.5 text-[11px] leading-5 text-[#4F5B62]">
        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        প্রকৃত পেমেন্ট API এখনো নেই। উপরের সব মূল্য, ব্যবহারের সংখ্যা ও লেনদেন
        প্রিভিউয়ের জন্য।
      </p>
    </div>
  )
}
