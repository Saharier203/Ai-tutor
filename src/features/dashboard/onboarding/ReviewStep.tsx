import type { ReactNode } from 'react'
import {
  CalendarDays,
  Clock,
  GraduationCap,
  Pencil,
  Target,
  User,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  getClassOption,
  getCurriculumVersion,
  getDailyStudyLabel,
  getGoalOptions,
  getTargetGpaLabel,
} from '../../../mocks/onboardingOptions'
import { formatBanglaDate } from '../../../utils/date'
import { toBanglaNumber } from '../../../utils/number'
import type { OnboardingDraft } from '../../../types/onboarding'

type ReviewStepProps = {
  draft: OnboardingDraft
  studentName: string
  studentEmail: string
  onEdit: (step: number) => void
}

type SummaryRowProps = {
  icon: LucideIcon
  title: string
  editStep?: number
  onEdit: (step: number) => void
  children: ReactNode
}

function SummaryRow({ icon: Icon, title, editStep, onEdit, children }: SummaryRowProps) {
  return (
    <div className="rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
            <Icon className="h-4 w-4 text-[#08749D]" />
          </span>
          <p className="text-[13px] font-semibold text-[#181C1F]">{title}</p>
        </div>
        {typeof editStep === 'number' && (
          <button
            type="button"
            onClick={() => onEdit(editStep)}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-semibold text-[#08749D] transition-colors hover:bg-white"
          >
            <Pencil className="h-3.5 w-3.5" />
            সম্পাদনা
          </button>
        )}
      </div>
      <div className="mt-2.5 text-[13px] leading-5 text-[#4F5B62]">{children}</div>
    </div>
  )
}

export default function ReviewStep({
  draft,
  studentName,
  studentEmail,
  onEdit,
}: ReviewStepProps) {
  const classOption = getClassOption(draft.classId)
  const version = getCurriculumVersion(draft.classId, draft.curriculumVersionId)
  const goals = getGoalOptions(draft.goalIds)

  return (
    <div className="space-y-3">
      <SummaryRow icon={User} title="শিক্ষার্থী" onEdit={onEdit}>
        <p className="font-semibold text-[#181C1F">{studentName}</p>
        {studentEmail && <p>{studentEmail}</p>}
      </SummaryRow>

      <SummaryRow icon={GraduationCap} title="শ্রেণি ও শিক্ষাক্রম" editStep={0} onEdit={onEdit}>
        <p className="font-semibold text-[#181C1F]">{classOption?.label ?? 'বেছে নেওয়া হয়নি'}</p>
        <p>{version?.label ?? 'শিক্ষাক্রম বেছে নেওয়া হয়নি'}</p>
      </SummaryRow>

      <SummaryRow icon={Target} title="লক্ষ্য ও দৈনিক সময়" editStep={1} onEdit={onEdit}>
        <p className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[#08749D]" />
          প্রতিদিন {getDailyStudyLabel(draft.dailyMinutes)}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {goals.map((goal) => (
            <span
              key={goal.id}
              className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-[#4F5B62]"
            >
              {goal.label}
            </span>
          ))}
        </div>
      </SummaryRow>

      <SummaryRow icon={CalendarDays} title="লক্ষ্য পরীক্ষা" editStep={2} onEdit={onEdit}>
        <p className="font-semibold text-[#181C1F]">
          {draft.examName} · {toBanglaNumber(draft.examYear)}
        </p>
        <p>{formatBanglaDate(draft.examDate)}</p>
        <p>লক্ষ্য: {getTargetGpaLabel(draft.targetGpa)}</p>
      </SummaryRow>
    </div>
  )
}
