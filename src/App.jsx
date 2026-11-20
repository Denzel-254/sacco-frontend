import { Routes, Route, Navigate } from "react-router-dom"
import Landing from "@/pages/landing"
import Login from "@/pages/login"
import Signup from "@/pages/signup"
import Guide from "@/pages/guide"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import Overview from "@/pages/dashboard/overview"
import MembersPage from "@/pages/dashboard/members"
import MemberDetail from "@/pages/dashboard/member-detail"
import SavingsPage from "@/pages/dashboard/savings"
import LoansPage from "@/pages/dashboard/loans"
import LoanDetail from "@/pages/dashboard/loan-detail"
import RepaymentsPage from "@/pages/dashboard/repayments"
import MpesaPage from "@/pages/dashboard/mpesa"
import ReportsPage from "@/pages/dashboard/reports"
import PaymentsPage from "@/pages/dashboard/payments"
import FeesPage from "@/pages/dashboard/fees"
import CollectionsPage from "@/pages/dashboard/collections"
import SettingsPage from "@/pages/dashboard/settings"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/guide" element={<Guide />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Overview />} />
        <Route path="members" element={<MembersPage />} />
        <Route path="members/:id" element={<MemberDetail />} />
        <Route path="savings" element={<SavingsPage />} />
        <Route path="loans" element={<LoansPage />} />
        <Route path="loans/:id" element={<LoanDetail />} />
        <Route path="repayments" element={<RepaymentsPage />} />
        <Route path="mpesa" element={<MpesaPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="fees" element={<FeesPage />} />
        <Route path="collections" element={<CollectionsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
