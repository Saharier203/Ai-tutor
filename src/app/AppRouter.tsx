import { BrowserRouter, Route, Routes } from 'react-router-dom'
import App from '../App'
import LoginPage from '../features/auth/LoginPage'
import RegisterPage from '../features/auth/RegisterPage'
import ForbiddenPage from '../features/auth/ForbiddenPage'
import NotFoundPage from '../features/auth/NotFoundPage'
import OnboardingPage from '../features/dashboard/onboarding/OnboardingPage'
import DashboardPage from '../features/dashboard/DashboardPage'
import SubjectsPage from '../features/curriculum/SubjectsPage'
import SubjectDetailPage from '../features/curriculum/SubjectDetailPage'
import TopicDetailPage from '../features/curriculum/TopicDetailPage'
import LearningPage from '../features/curriculum/LearningPage'
import NewExamPage from '../features/exams/NewExamPage'
import ExamSessionPage from '../features/exams/ExamSessionPage'
import DemoExamResultPage from '../features/exams/DemoExamResultPage'
import WrittenExamDemoPage from '../features/exams/WrittenExamDemoPage'
import ExamHistoryPage from '../features/exams/ExamHistoryPage'
import ResultsPage from '../features/results/ResultsPage'
import AnswerSheetsPage from '../features/results/AnswerSheetsPage'
import PerformancePage from '../features/results/PerformancePage'
import SubscriptionPage from '../features/subscriptions/SubscriptionPage'
import ProfilePage from '../features/account/ProfilePage'
import AccountSettingsPage from '../features/account/AccountSettingsPage'
import NotificationsPage from '../features/notifications/NotificationsPage'
import SupportPage from '../features/support/SupportPage'
import StudentLayout from '../layouts/StudentLayout'
import AdminLayout from '../layouts/AdminLayout'
import AdminDashboard from '../features/admin/Dashboard'
import AcademicPage from '../features/admin/Academic'
import { QuestionFormPage, QuestionImportPage, QuestionsListPage, RubricsPage } from '../features/admin/Questions'
import { ExamFormPage, ExamPreviewPage, ExamsListPage } from '../features/admin/Exams'
import { AiApprovalPage, AiGeneratePage, AiUsagePage, GradingDetailPage, GradingQueuePage } from '../features/admin/AiManagement'
import { ComplaintsPage, UsersPage } from '../features/admin/Operations'
import { PaymentsPage, SubscriptionsPage } from '../features/admin/Commerce'
import { AdminNotificationsPage, ResourcesPage, WebsiteContentPage } from '../features/admin/Content'
import { AdminSettingsPage, AuditLogsPage, ReportsPage } from '../features/admin/System'
import { AuthProvider } from './AuthProvider'
import {
  AdminAccess,
  OnboardingOnly,
  PublicOnly,
  RequireAuth,
  RequireCompletedOnboarding,
} from './RouteGuards'

export default function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<App />} />

          <Route element={<PublicOnly />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<RequireAuth />}>
            <Route element={<OnboardingOnly />}>
              <Route path="/onboarding" element={<OnboardingPage />} />
            </Route>

            <Route element={<RequireCompletedOnboarding />}>
              {/* Focused exam experience: no student navigation while active */}
              <Route path="/exams/session" element={<ExamSessionPage />} />
              <Route path="/exams/session/result" element={<DemoExamResultPage />} />

              <Route element={<StudentLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/subjects" element={<SubjectsPage />} />
                <Route path="/subjects/:subjectId" element={<SubjectDetailPage />} />
                <Route
                  path="/subjects/:subjectId/chapters/:chapterId/topics/:topicId"
                  element={<TopicDetailPage />}
                />
                <Route path="/exams/new" element={<NewExamPage />} />
                <Route path="/exams/history" element={<ExamHistoryPage />} />
                <Route path="/exams/written" element={<WrittenExamDemoPage />} />
                <Route path="/results" element={<ResultsPage />} />
                <Route path="/answer-sheets" element={<AnswerSheetsPage />} />
                <Route path="/performance" element={<PerformancePage />} />
                <Route path="/learning" element={<LearningPage />} />
                <Route path="/subscription" element={<SubscriptionPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/account" element={<AccountSettingsPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/support" element={<SupportPage />} />
              </Route>
            </Route>
          </Route>

          {/* Admin panel: real admin/staff OR temporary frontend demo session (env-flag gated) */}
          <Route element={<AdminAccess />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="academic" element={<AcademicPage />} />
              <Route path="questions" element={<QuestionsListPage />} />
              <Route path="questions/new" element={<QuestionFormPage />} />
              <Route path="questions/import" element={<QuestionImportPage />} />
              <Route path="questions/:id/edit" element={<QuestionFormPage />} />
              <Route path="rubrics" element={<RubricsPage />} />
              <Route path="exams" element={<ExamsListPage />} />
              <Route path="exams/new" element={<ExamFormPage />} />
              <Route path="exams/:id" element={<ExamPreviewPage />} />
              <Route path="exams/:id/edit" element={<ExamFormPage />} />
              <Route path="ai/generate" element={<AiGeneratePage />} />
              <Route path="ai/approval" element={<AiApprovalPage />} />
              <Route path="ai/grading" element={<GradingQueuePage />} />
              <Route path="ai/grading/:id" element={<GradingDetailPage />} />
              <Route path="ai/manual-review" element={<GradingQueuePage />} />
              <Route path="ai/usage" element={<AiUsagePage />} />
              <Route path="complaints" element={<ComplaintsPage />} />
              <Route path="subscriptions" element={<SubscriptionsPage />} />
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="resources" element={<ResourcesPage />} />
              <Route path="content" element={<WebsiteContentPage />} />
              <Route path="notifications" element={<AdminNotificationsPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="audit-logs" element={<AuditLogsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>
          </Route>

          <Route path="/forbidden" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
