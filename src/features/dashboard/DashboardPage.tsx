import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Info,
  Loader2,
  RotateCw,
  UserRound,
} from 'lucide-react'
import EmptyStateCard from '../../components/EmptyStateCard'
import { useAuth } from '../../app/AuthProvider'
import { usePageTitle } from '../../hooks/usePageTitle'
import {
  listClasses,
  listCurriculumVersions,
  listSubjects,
} from '../../services/curriculumService'
import type {
  ClassRecord,
  CurriculumVersionRecord,
  SubjectRecord,
} from '../../types/profile'

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-4">
      <p className="text-[12px] font-medium text-[#4F5B62]">{label}</p>
      <p className="mt-1 text-[15px] font-semibold leading-6 text-[#181C1F]">{value}</p>
    </div>
  )
}

export default function DashboardPage() {
  usePageTitle('ড্যাশবোর্ড | প্রস্তুতি')

  const { user } = useAuth()
  const [classes, setClasses] = useState<ClassRecord[]>([])
  const [versions, setVersions] = useState<CurriculumVersionRecord[]>([])
  const [subjects, setSubjects] = useState<SubjectRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const classId = user?.onboarding.classId
  const curriculumVersionId = user?.onboarding.curriculumVersionId

  useEffect(() => {
    if (!classId || !curriculumVersionId) {
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError('')

    Promise.all([
      listClasses(),
      listCurriculumVersions(classId),
      listSubjects(classId, curriculumVersionId),
    ])
      .then(([classPage, versionPage, subjectPage]) => {
        if (cancelled) return
        setClasses(classPage.items)
        setVersions(versionPage.items)
        setSubjects(subjectPage.items)
      })
      .catch(() => {
        if (cancelled) return
        setError('শিক্ষাক্রমের তথ্য লোড করা যায়নি। আবার চেষ্টা করুন।')
      })
      .finally(() => {
        if (cancelled) return
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [classId, curriculumVersionId, reloadKey])

  if (!user) return null

  const classLabel = classes.find((item) => item.id === user.onboarding.classId)
  const versionLabel = versions.find(
    (item) => item.id === user.onboarding.curriculumVersionId,
  )
  const joined = new Date(user.createdAt).toLocaleDateString('bn-BD', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const classValue = classLabel
    ? classLabel.nameBn || classLabel.name
    : !classId
      ? 'নির্ধারণ করা হয়নি'
      : loading
        ? 'লোড হচ্ছে...'
        : 'পাওয়া যায়নি'
  const versionValue = versionLabel
    ? versionLabel.nameBn || versionLabel.name
    : !curriculumVersionId
      ? 'নির্ধারণ করা হয়নি'
      : loading
        ? 'লোড হচ্ছে...'
        : 'পাওয়া যায়নি'

  return (
    <div className="space-y-6">
      {!user.onboarding.completed && (
        <section className="flex flex-col gap-3 rounded-2xl border border-[#D5E6EF] bg-[#EFF7FC] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#08749D]" />
            <div>
              <p className="text-[14px] font-semibold text-[#181C1F]">
                আপনার প্রস্তুতি এখনো সাজানো হয়নি
              </p>
              <p className="mt-0.5 text-[13px] leading-5 text-[#4F5B62]">
                ক্লাস ও শিক্ষাক্রম বেছে নিলে আপনার বিষয়গুলো দেখা যাবে। আপাতত
                ড্যাশবোর্ড ও অন্যান্য পাতা ঘুরে দেখতে পারেন।
              </p>
            </div>
          </div>
          <Link to="/onboarding" className="primary-button h-11 w-fit shrink-0 px-4">
            প্রস্তুতি সাজান
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      )}

      <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="eyebrow">স্বাগতম</p>
            <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
              {user.name}
            </h1>
            <p className="mt-1 text-[13px] leading-6 text-[#4F5B62]">
              {user.email} · যোগদান {joined}
            </p>
          </div>
          <Link to="/profile" className="secondary-button h-11 w-fit px-4">
            <UserRound className="h-4 w-4" />
            প্রোফাইল দেখুন
          </Link>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <StatTile label="শ্রেণি" value={classValue} />
          <StatTile label="শিক্ষাক্রম" value={versionValue} />
          <StatTile
            label="লক্ষ্য পরীক্ষা"
            value={
              user.onboarding.examName
                ? `${user.onboarding.examName} ${user.onboarding.examYear ?? ''}`
                : 'নির্ধারিত হয়নি'
            }
          />
        </div>
      </section>

      <section aria-labelledby="subjects-heading">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 id="subjects-heading" className="text-[20px] font-bold text-[#181C1F]">
              আপনার বিষয়গুলো
            </h2>
            <p className="mt-1 text-[13px] text-[#4F5B62]">
              নির্বাচিত শ্রেণি ও শিক্ষাক্রম অনুযায়ী পাওয়া বিষয়।
            </p>
          </div>
          <GraduationCap className="h-5 w-5 shrink-0 text-[#08749D]" />
        </div>

        {loading ? (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#DCE3E8] bg-white p-5 text-[13px] text-[#4F5B62]">
            <Loader2 className="h-4 w-4 animate-spin" />
            বিষয় লোড হচ্ছে...
          </div>
        ) : error ? (
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-[#F0C7D0] bg-[#FFF7F8] p-5 text-[13px] text-[#8D2F46] sm:flex-row sm:items-center sm:justify-between">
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
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
          <div className="mt-4">
            <EmptyStateCard
              icon={BookOpen}
              title="এখনো কোনো বিষয় যোগ করা হয়নি"
              description={
                classId && curriculumVersionId
                  ? 'এই শ্রেণি ও শিক্ষাক্রমের জন্য প্রশাসন এখনো কোনো বিষয় যোগ করেনি। বিষয় যোগ হলে এখানে দেখা যাবে।'
                  : 'ক্লাস ও শিক্ষাক্রম নির্বাচন করলে আপনার বিষয়গুলো এখানে দেখা যাবে।'
              }
            />
          </div>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section aria-labelledby="recent-heading">
          <h2 id="recent-heading" className="text-[20px] font-bold text-[#181C1F]">
            সাম্প্রতিক পরীক্ষা
          </h2>
          <div className="mt-3">
            <EmptyStateCard
              icon={ClipboardList}
              title="এখনো কোনো পরীক্ষা নেওয়া হয়নি"
              description="পরীক্ষা মডিউল এখনো চালু হয়নি। পরীক্ষা নেওয়ার ব্যবস্থা যুক্ত হলে এখানে আপনার সাম্প্রতিক কার্যক্রম দেখা যাবে।"
              action={
                <Link to="/exams/new" className="secondary-button h-11 px-4">
                  নতুন পরীক্ষা
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
          </div>
        </section>

        <section aria-labelledby="progress-heading">
          <h2 id="progress-heading" className="text-[20px] font-bold text-[#181C1F]">
            অগ্রগতি ও পারফরম্যান্স
          </h2>
          <div className="mt-3">
            <EmptyStateCard
              icon={BarChart3}
              title="পারফরম্যান্স ডেটা এখনো নেই"
              description="পরীক্ষার ফলাফল ও স্কোর সংরক্ষণ শুরু হলে এখানে প্রকৃত অগ্রগতি দেখানো হবে। আপাতত নকশা যাচাইয়ের জন্য ডেমো প্রিভিউ দেখা যাবে।"
              action={
                <Link to="/performance" className="secondary-button h-11 px-4">
                  ডেমো প্রিভিউ দেখুন
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
          </div>
        </section>
      </div>

      {user.onboarding.examDate && (
        <section className="flex items-start gap-3 rounded-xl border border-[#D5E6EF] bg-[#EFF7FC] p-4">
          <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-[#08749D]" />
          <div>
            <p className="text-[13px] font-semibold text-[#08749D]">লক্ষ্য পরীক্ষার তারিখ</p>
            <p className="mt-0.5 text-[13px] text-[#4F5B62]">{user.onboarding.examDate}</p>
          </div>
        </section>
      )}
    </div>
  )
}
