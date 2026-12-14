import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, GraduationCap, Loader2, RotateCw } from 'lucide-react'
import EmptyStateCard from '../../components/EmptyStateCard'
import { useAuth } from '../../app/AuthProvider'
import { usePageTitle } from '../../hooks/usePageTitle'
import { listSubjects } from '../../services/curriculumService'
import type { SubjectRecord } from '../../types/profile'

export default function SubjectsPage() {
  usePageTitle('বিষয়সমূহ | প্রস্তুতি')

  const { user } = useAuth()
  const classId = user?.onboarding.classId
  const curriculumVersionId = user?.onboarding.curriculumVersionId
  const hasSelection = Boolean(classId && curriculumVersionId)

  const [subjects, setSubjects] = useState<SubjectRecord[]>([])
  const [loading, setLoading] = useState(hasSelection)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!classId || !curriculumVersionId) {
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError('')

    listSubjects(classId, curriculumVersionId)
      .then((page) => {
        if (cancelled) return
        setSubjects(page.items)
      })
      .catch(() => {
        if (cancelled) return
        setError('বিষয়ের তালিকা লোড করা যায়নি। আবার চেষ্টা করুন।')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [classId, curriculumVersionId, reloadKey])

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">শিক্ষাক্রম</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          আপনার বিষয়সমূহ
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          নির্বাচিত শ্রেণি ও শিক্ষাক্রম অনুযায়ী বিষয় বেছে নিন। বিষয়ে ক্লিক
          করলে অধ্যায় ও টপিক দেখা যাবে।
        </p>
      </div>

      {!hasSelection ? (
        <EmptyStateCard
          icon={GraduationCap}
          title="আগে ক্লাস ও শিক্ষাক্রম বেছে নিন"
          description="বিষয় দেখতে প্রস্তুতি সাজিয়ে আপনার শ্রেণি ও শিক্ষাক্রম নির্বাচন করুন।"
          action={
            <Link to="/onboarding" className="primary-button h-11 px-4">
              প্রস্তুতি সাজান
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
      ) : loading ? (
        <div className="flex items-center gap-2 rounded-2xl border border-[#DCE3E8] bg-white p-5 text-[13px] text-[#4F5B62]">
          <Loader2 className="h-4 w-4 animate-spin" />
          বিষয়ের তালিকা লোড হচ্ছে...
        </div>
      ) : error ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#F0C7D0] bg-[#FFF7F8] p-5 text-[13px] text-[#8D2F46] sm:flex-row sm:items-center sm:justify-between">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="secondary-button h-10 w-fit shrink-0 px-4"
          >
            <RotateCw className="h-4 w-4" />
            আবার চেষ্টা করুন
          </button>
        </div>
      ) : subjects.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <Link
              key={subject.id}
              to={`/subjects/${subject.id}`}
              className="group rounded-xl border border-[#DCE3E8] bg-white p-4 transition-colors hover:border-[#A9CADB]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF7FC]">
                <BookOpen className="h-4 w-4 text-[#08749D]" />
              </span>
              <p className="mt-3 flex items-center justify-between gap-2 text-[15px] font-semibold text-[#181C1F]">
                {subject.nameBn || subject.name}
                <ArrowRight className="h-4 w-4 shrink-0 text-[#08749D] transition-transform group-hover:translate-x-0.5" />
              </p>
              <p className="mt-0.5 text-[12px] text-[#4F5B62]">{subject.name}</p>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyStateCard
          icon={BookOpen}
          title="এখনো কোনো বিষয় যোগ করা হয়নি"
          description="এই শ্রেণি ও শিক্ষাক্রমের জন্য প্রশাসন এখনো কোনো বিষয় যোগ করেনি। বিষয় যোগ হলে এখানে দেখা যাবে।"
        />
      )}
    </div>
  )
}
