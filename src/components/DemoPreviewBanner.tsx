import { FlaskConical } from 'lucide-react'

/**
 * Prominent marker for frontend-only demo preview pages. Every demo page
 * must render this so fictional preview data can never be mistaken for a
 * student's real records. Remove together with the demo data module
 * (src/mocks/demoHistoryData.ts) when the real exams backend lands.
 */
export default function DemoPreviewBanner() {
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-2xl border border-[#E5C07B] bg-[#FFF8E6] p-4 sm:p-5"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFEFC4]">
        <FlaskConical className="h-5 w-5 text-[#7A5B00]" />
      </span>
      <div>
        <p className="text-[14px] font-bold text-[#7A5B00]">
          ডেমো প্রিভিউ — এগুলো প্রকৃত তথ্য নয়
        </p>
        <p className="mt-0.5 text-[13px] leading-5 text-[#6B5A1E]">
          পরীক্ষা মডিউল তৈরি হলে এখানে আপনার প্রকৃত পরীক্ষা, স্কোর ও উত্তরপত্র
          দেখা যাবে। আপাতত পাতার নকশা যাচাইয়ের জন্য কাল্পনিক ডেমো তথ্য দেখানো
          হচ্ছে — কোনো তথ্যই সংরক্ষিত নয়।
        </p>
      </div>
    </div>
  )
}
