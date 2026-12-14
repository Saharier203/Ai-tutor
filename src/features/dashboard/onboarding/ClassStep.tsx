import ChoiceCard from './ChoiceCard'
import { classOptions, getCurriculumVersions } from '../../../mocks/onboardingOptions'
import type { OnboardingErrors } from '../../../types/onboarding'

type ClassStepProps = {
  classId: string
  curriculumVersionId: string
  errors: OnboardingErrors
  onClassChange: (classId: string) => void
  onVersionChange: (versionId: string) => void
}

export default function ClassStep({
  classId,
  curriculumVersionId,
  errors,
  onClassChange,
  onVersionChange,
}: ClassStepProps) {
  const versions = getCurriculumVersions(classId)

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="text-[15px] font-semibold text-[#181C1F]">
          আপনি কোন শ্রেণিতে পড়েন?
        </legend>
        <p className="mt-1 text-[13px] leading-5 text-[#4F5B62]">
          শ্রেণি বেছে নিলে আপনার জন্য প্রযোজ্য শিক্ষাক্রম দেখানো হবে।
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {classOptions.map((option) => (
            <ChoiceCard
              key={option.id}
              name="classId"
              value={option.id}
              type="radio"
              label={option.label}
              meta={option.stage}
              selected={classId === option.id}
              onChange={() => onClassChange(option.id)}
            />
          ))}
        </div>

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
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {versions.map((option) => (
              <ChoiceCard
                key={option.id}
                name="curriculumVersionId"
                value={option.id}
                type="radio"
                label={option.label}
                description={option.description}
                selected={curriculumVersionId === option.id}
                onChange={() => onVersionChange(option.id)}
              />
            ))}
          </div>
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
