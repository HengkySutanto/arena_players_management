import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { Dashboard } from './pages/Dashboard';

// =============================================================================
// ORIGINAL IMPORTS - PRESERVED FOR FUTURE USE (Supabase Auth)
// Uncomment these when re-enabling Supabase authentication:
// import { ProtectedRoute } from './components/ProtectedRoute';
// import { Login } from './pages/Login';
// =============================================================================

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              iconTheme: {
                primary: '#10B981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#fff',
              },
            },
          }}
        />
        <Routes>
          {/* Direct access to Dashboard - No authentication required */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* =============================================================================
           * ORIGINAL ROUTES - PRESERVED FOR FUTURE USE (Supabase Auth)
           * Uncomment these and comment out the direct Dashboard route above
           * when re-enabling Supabase authentication:
           *
           * <Route path="/login" element={<Login />} />
           * <Route
           *   path="/dashboard"
           *   element={
           *     <ProtectedRoute>
           *       <Dashboard />
           *     </ProtectedRoute>
           *   }
           * />
           * ============================================================================= */}
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
