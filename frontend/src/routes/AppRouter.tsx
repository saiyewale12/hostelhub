import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import SuperAdminRoute from '../components/SuperAdminRoute';
import RoleRoute, { RoleHomeRedirect } from '../components/RoleRoute';

import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import SignUpPage from '../pages/SignUpPage';
import AboutPage from '../pages/AboutPage';
import FeaturesPage from '../pages/FeaturesPage';
import NotFoundPage from '../pages/NotFoundPage';

import DashboardPage from '../pages/DashboardPage';
import UsersPage from '../pages/UsersPage';
import HostelsPage from '../pages/HostelsPage';
import HostelDetailsPage from '../pages/HostelDetailsPage';
import AvailableRoomsPage from '../pages/AvailableRoomsPage';
import RoomDetailsPage from '../pages/RoomDetailsPage';
import RoomsPage from '../pages/RoomsPage';
import AdminDashboardPage from '../pages/AdminDashboardPage';
import AdminBannersPage from '../pages/AdminBannersPage';
import AdminRoomsPage from '../pages/AdminRoomsPage';
import AdminReviewsPage from '../pages/AdminReviewsPage';
import OwnerOnboardingPage from '../pages/OwnerOnboardingPage';
import OwnerPropertyPage from '../pages/OwnerPropertyPage';
import OwnerOccupantsPage from '../pages/OwnerOccupantsPage';
import OwnerWardensPage from '../pages/OwnerWardensPage';
import OwnerEnquiriesPage from '../pages/OwnerEnquiriesPage';
import StudentEnquiriesPage from '../pages/StudentEnquiriesPage';
import StudentAdmissionsPage from '../pages/StudentAdmissionsPage';
import SuperAdminOwnerApplicationsPage from '../pages/SuperAdminOwnerApplicationsPage';

import ProtectedRoute from '../components/ProtectedRoute';
import GuestRoute from '../components/GuestRoute';
import { useAuth } from '../context/AuthContext';

function OnboardingRouteRedirect() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || !user) {
    return <Navigate to="/signup?role=owner" replace />;
  }
  if (user.role === 'OWNER' || user.role === 'ROOM_OWNER') {
    return <Navigate to="/owner/onboarding" replace />;
  }
  if (user.role === 'PENDING_OWNER') {
    return <Navigate to="/owner" replace />;
  }
  if (user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') {
    return <Navigate to="/superadmin/owner-applications" replace />;
  }
  return <Navigate to="/student/onboarding" replace />;
}

const router = createBrowserRouter([
  { path: '/admin/*', element: <Navigate to="/superadmin" replace /> },
  {
    path: '/superadmin',
    element: <SuperAdminRoute />,
    children: [
      {
        element: <DashboardLayout adminPortal />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'users', element: <UsersPage /> },
          { path: 'hostels', element: <AdminDashboardPage section="hostels" /> },
          { path: 'rooms', element: <AdminRoomsPage /> },
          { path: 'banners', element: <AdminBannersPage /> },
          { path: 'owner-applications', element: <SuperAdminOwnerApplicationsPage /> },
          { path: 'reviews', element: <AdminReviewsPage /> },
        ],
      },
    ],
  },
  {
    path: '/owner',
    element: <RoleRoute role="PENDING_OWNER" />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          {
            element: <RoleRoute role="OWNER" />,
            children: [
              { path: 'onboarding', element: <Navigate to="/owner" replace /> },
              { path: 'property', element: <OwnerPropertyPage /> },
              { path: 'enquiries', element: <OwnerEnquiriesPage /> },
              { path: 'rooms', element: <RoomsPage /> },
              { path: 'occupants', element: <OwnerOccupantsPage /> },
              { path: 'wardens', element: <OwnerWardensPage /> },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '/warden',
    element: <RoleRoute role="WARDEN" />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'enquiries', element: <OwnerEnquiriesPage /> },
          { path: 'rooms', element: <RoomsPage /> },
          { path: 'occupants', element: <OwnerOccupantsPage /> },
        ],
      },
    ],
  },
  {
    path: '/student',
    element: <RoleRoute role="STUDENT" />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'enquiries', element: <StudentEnquiriesPage /> },
          { path: 'admissions', element: <StudentAdmissionsPage /> },
          { path: 'onboarding', element: <OwnerOnboardingPage /> },
        ],
      },
    ],
  },
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'hostels', element: <HostelsPage /> },
      { path: 'hostels/:id', element: <HostelDetailsPage /> },
      { path: 'rooms', element: <AvailableRoomsPage /> },
      { path: 'rooms/:id', element: <RoomDetailsPage /> },
      { path: 'features', element: <FeaturesPage /> },
      { path: 'onboarding', element: <OnboardingRouteRedirect /> },
      {
        element: <GuestRoute />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'signup', element: <SignUpPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },

  {
    element: <ProtectedRoute />,
    children: [
      { path: 'dashboard', element: <RoleHomeRedirect /> },
      { path: 'users', element: <RoleHomeRedirect /> },
    ],
  },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
