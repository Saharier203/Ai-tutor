import { BookOpen, GraduationCap, Loader2, RotateCw } from 'lucide-react'
import type { ClassRecord, CurriculumVersionRecord } from '../../../types/profile'
import type { OnboardingErrors } from '../../../types/onboarding'
import ChoiceCard from './ChoiceCard'

type ClassStepProps = {
  classId: string
  curriculumVersionId: string
  classes: ClassRecord[]
  versions: CurriculumVersionRecord[]
  classesLoading: boolean
  versionsLoading: boolean
  classesFailed: boolean
  versionsFailed: boolean
  onRetry: () => void
  errors: OnboardingErrors
  onClassChange: (classId: string) => void
  onVersionChange: (versionId: string) => void
}

export default function ClassStep({
  classId,
  curriculumVersionId,
  classes,
  versions,
  classesLoading,
  versionsLoading,
  classesFailed,
  versionsFailed,
  onRetry,
  errors,
  onClassChange,
  onVersionChange,
}: ClassStepProps) {
  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="text-[15px] font-semibold text-[#181C1F]">
          আপনি কোন শ্রেণিতে পড়েন?
        </legend>
        <p className="mt-1 text-[13px] leading-5 text-[#4F5B62]">
          শ্রেণি বেছে নিলে আপনার জন্য প্রযোজ্য শিক্ষাক্রম দেখানো হবে।
        </p>

        {classesLoading ? (
          <p className="mt-4 flex items-center gap-2 rounded-lg border border-[#DCE3E8] bg-[#F7F9FD] px-4 py-3 text-[13px] text-[#4F5B62]">
            <Loader2 className="h-4 w-4 animate-spin" />
            শ্রেণির তালিকা লোড হচ্ছে...
          </p>
        ) : classesFailed ? (
          <div className="mt-4 flex flex-col gap-3 rounded-lg border border-[#F0C7D0] bg-[#FFF7F8] px-4 py-3 text-[13px] text-[#8D2F46] sm:flex-row sm:items-center sm:justify-between">
            <p>শ্রেণির তালিকা লোড করা যায়নি।</p>
            <button type="button" onClick={onRetry} className="secondary-button h-9 w-fit shrink-0 px-3">
              <RotateCw className="h-4 w-4" />
              আবার চেষ্টা করুন
            </button>
          </div>
        ) : classes.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-[#DCE3E8] bg-[#F7F9FD] px-4 py-3 text-[13px] text-[#4F5B62]">
            এখন কোনো সক্রিয় শ্রেণি পাওয়া যায়নি। প্রশাসন শ্রেণি যোগ করলে আবার চেষ্টা করুন।
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {classes.map((option) => (
              <ChoiceCard
                key={option.id}
                name="classId"
                value={option.id}
                type="radio"
                label={option.nameBn || option.name}
                meta={option.name}
                icon={GraduationCap}
                selected={classId === option.id}
                onChange={() => onClassChange(option.id)}
              />
            ))}
          </div>
        )}

        {errors.classId && (
          <p role="alert" className="mt-2 text-[12px] font-medium text-[#B83B58]">
            {errors.classId}
          </p>
        )}
      </fieldset>

      <fieldset>
        <legend className="text-[15px] font-semibold text-[#181C1F]">
          কোন শিক্ষাক্রম বা সংস্করণ অনুসরণ করছেন?
        </legend>
        <p className="mt-1 text-[13px] leading-5 text-[#4F5B62]">
          সঠিক সংস্করণ বেছে নিলে টপিক আর অনুশীলন মিলে যাবে।
        </p>

        {classId ? (
          versionsLoading ? (
            <p className="mt-4 flex items-center gap-2 rounded-lg border border-[#DCE3E8] bg-[#F7F9FD] px-4 py-3 text-[13px] text-[#4F5B62]">
              <Loader2 className="h-4 w-4 animate-spin" />
              শিক্ষাক্রম লোড হচ্ছে...
            </p>
          ) : versionsFailed ? (
            <div className="mt-4 flex flex-col gap-3 rounded-lg border border-[#F0C7D0] bg-[#FFF7F8] px-4 py-3 text-[13px] text-[#8D2F46] sm:flex-row sm:items-center sm:justify-between">
              <p>শিক্ষাক্রমের তালিকা লোড করা যায়নি।</p>
              <button type="button" onClick={onRetry} className="secondary-button h-9 w-fit shrink-0 px-3">
                <RotateCw className="h-4 w-4" />
                আবার চেষ্টা করুন
              </button>
            </div>
          ) : versions.length === 0 ? (
            <p className="mt-4 rounded-lg border border-dashed border-[#DCE3E8] bg-[#F7F9FD] px-4 py-3 text-[13px] text-[#4F5B62]">
              এই শ্রেণির জন্য এখন কোনো সক্রিয় শিক্ষাক্রম পাওয়া যায়নি।
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {versions.map((option) => (
                <ChoiceCard
                  key={option.id}
                  name="curriculumVersionId"
                  value={option.id}
                  type="radio"
                  label={option.nameBn || option.name}
                  description={option.name}
                  icon={BookOpen}
                  selected={curriculumVersionId === option.id}
                  onChange={() => onVersionChange(option.id)}
                />
              ))}
            </div>
          )
        ) : (
          <p className="mt-4 rounded-lg border border-dashed border-[#DCE3E8] bg-[#F7F9FD] px-4 py-3 text-[13px] text-[#4F5B62]">
            আগে একটি শ্রেণি বেছে নিন।
          </p>
        )}

        {errors.curriculumVersionId && (
          <p role="alert" className="mt-2 text-[12px] font-medium text-[#B83B58]">
            {errors.curriculumVersionId}
          </p>
        )}
      </fieldset>
    </div>
  )
}
