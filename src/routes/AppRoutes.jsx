import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import DashboardLayout from '../components/layout/DashboardLayout';
import { ROLES, PERMISSIONS } from '../utils/permissions';

// Auth & Landing
import PortalHome from '../pages/auth/PortalHome';
import SupportLogin from '../pages/auth/SupportLogin';
import AdminLogin from '../pages/auth/AdminLogin';
import ForgotPassword from '../pages/auth/ForgotPassword';

// Support Pages (10)
import SupportDashboard from '../pages/support/SupportDashboard';
import SupportRefundManagement from '../pages/support/RefundManagement';
import CustomerQueries from '../pages/support/CustomerQueries';
import Verification from '../pages/support/Verification';
import SupportOffersCoupons from '../pages/support/OffersCoupons';
import OrderSupport from '../pages/support/OrderSupport';
import Communication from '../pages/support/Communication';
import TicketManagement from '../pages/support/TicketManagement';
import Escalation from '../pages/support/Escalation';
import FeedbackManagement from '../pages/support/FeedbackManagement';

// Admin Pages (15)
import AdminDashboard from '../pages/admin/AdminDashboard';
import CustomerManagement from '../pages/admin/CustomerManagement';
import RestaurantManagement from '../pages/admin/RestaurantManagement';
import DeliveryPartnerManagement from '../pages/admin/DeliveryPartnerManagement';
import OrderManagement from '../pages/admin/OrderManagement';
import FinanceManagement from '../pages/admin/FinanceManagement';
import PaymentManagement from '../pages/admin/PaymentManagement';
import AdminRefundManagement from '../pages/admin/RefundManagement';
import AdminOffersCoupons from '../pages/admin/OffersCoupons';
import DeliverySettings from '../pages/admin/DeliverySettings';
import CommissionManagement from '../pages/admin/CommissionManagement';
import StaffManagement from '../pages/admin/StaffManagement';
import ReportsAnalytics from '../pages/admin/ReportsAnalytics';
import NotificationManagement from '../pages/admin/NotificationManagement';
import SecuritySettings from '../pages/admin/SecuritySettings';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Auth & Portal Selector */}
      <Route path="/" element={<PortalHome />} />
      <Route path="/support/login" element={<SupportLogin />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Support Portal (strictly role: support) */}
      <Route
        path="/support"
        element={
          <ProtectedRoute allowedRole={ROLES.SUPPORT}>
            <DashboardLayout variant="support" />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <ProtectedRoute allowedRole={ROLES.SUPPORT} requiredPermission={PERMISSIONS.SUPPORT_DASHBOARD}>
              <SupportDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="refunds"
          element={
            <ProtectedRoute allowedRole={ROLES.SUPPORT} requiredPermission={PERMISSIONS.REFUNDS_VIEW}>
              <SupportRefundManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="queries"
          element={
            <ProtectedRoute allowedRole={ROLES.SUPPORT} requiredPermission={PERMISSIONS.QUERIES_MANAGE}>
              <CustomerQueries />
            </ProtectedRoute>
          }
        />
        <Route
          path="verification"
          element={
            <ProtectedRoute allowedRole={ROLES.SUPPORT} requiredPermission={PERMISSIONS.VERIFICATION_SUPPORT}>
              <Verification />
            </ProtectedRoute>
          }
        />
        <Route
          path="offers"
          element={
            <ProtectedRoute allowedRole={ROLES.SUPPORT} requiredPermission={PERMISSIONS.OFFERS_VIEW}>
              <SupportOffersCoupons />
            </ProtectedRoute>
          }
        />
        <Route
          path="orders"
          element={
            <ProtectedRoute allowedRole={ROLES.SUPPORT} requiredPermission={PERMISSIONS.ORDERS_SUPPORT}>
              <OrderSupport />
            </ProtectedRoute>
          }
        />
        <Route
          path="communication"
          element={
            <ProtectedRoute allowedRole={ROLES.SUPPORT} requiredPermission={PERMISSIONS.COMMUNICATION_MANAGE}>
              <Communication />
            </ProtectedRoute>
          }
        />
        <Route
          path="tickets"
          element={
            <ProtectedRoute allowedRole={ROLES.SUPPORT} requiredPermission={PERMISSIONS.TICKETS_MANAGE}>
              <TicketManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="escalations"
          element={
            <ProtectedRoute allowedRole={ROLES.SUPPORT} requiredPermission={PERMISSIONS.ESCALATIONS_MANAGE}>
              <Escalation />
            </ProtectedRoute>
          }
        />
        <Route
          path="feedback"
          element={
            <ProtectedRoute allowedRole={ROLES.SUPPORT} requiredPermission={PERMISSIONS.FEEDBACK_MANAGE}>
              <FeedbackManagement />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Admin Portal (strictly role: admin) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole={ROLES.ADMIN}>
            <DashboardLayout variant="admin" />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="customers" element={<CustomerManagement />} />
        <Route path="restaurants" element={<RestaurantManagement />} />
        <Route path="delivery-partners" element={<DeliveryPartnerManagement />} />
        <Route path="orders" element={<OrderManagement />} />
        <Route path="finance" element={<FinanceManagement />} />
        <Route path="payments" element={<PaymentManagement />} />
        <Route path="refunds" element={<AdminRefundManagement />} />
        <Route path="offers" element={<AdminOffersCoupons />} />
        <Route path="delivery-settings" element={<DeliverySettings />} />
        <Route path="commissions" element={<CommissionManagement />} />
        <Route path="staff" element={<StaffManagement />} />
        <Route path="reports" element={<ReportsAnalytics />} />
        <Route path="notifications" element={<NotificationManagement />} />
        <Route path="settings" element={<SecuritySettings />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
