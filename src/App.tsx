import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import LoginForm from "./components/auth/LoginForm";
import SignupForm from "./components/auth/SignupForm";
import OnboardingDashboard from "./pages/OnboardingDashboard";
import ContactsPage from "./pages/ContactsPage";
import AddContactsPage from "./pages/AddContactsPage";
import MessagingPage from "./pages/MessagingPage";
import SchedulingPage from "./pages/SchedulingPage";
import ReviewsPage from "./pages/ReviewsPage";
import IntegrationsPage from "./pages/IntegrationsPage";
import AccountPage from "./pages/AccountPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Component to handle auth-based routing
const AuthRouter = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null; // Show loading in ProtectedRoute
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route 
        path="/login" 
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginForm />
        } 
      />
      <Route 
        path="/signup" 
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <SignupForm />
        } 
      />
      
      {/* Protected routes */}
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <OnboardingDashboard />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/dashboard/contacts" 
        element={
          <ProtectedRoute>
            <ContactsPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/dashboard/add-contacts" 
        element={
          <ProtectedRoute>
            <AddContactsPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/dashboard/messaging" 
        element={
          <ProtectedRoute>
            <MessagingPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/dashboard/scheduling" 
        element={
          <ProtectedRoute>
            <SchedulingPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/dashboard/reviews" 
        element={
          <ProtectedRoute>
            <ReviewsPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/dashboard/integrations" 
        element={
          <ProtectedRoute>
            <IntegrationsPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/dashboard/account" 
        element={
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        } 
      />
      
      {/* Redirect root to appropriate page */}
      <Route 
        path="/" 
        element={
          <Navigate to={isAuthenticated ? "/dashboard/messaging" : "/login"} replace />
        } 
      />
      
      {/* 404 route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthRouter />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
