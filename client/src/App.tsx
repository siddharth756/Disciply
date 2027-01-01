import { lazy, Suspense, useEffect } from 'react';
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AppShell } from './components/AppShell.js';
import { ErrorBoundary } from './components/ErrorBoundary.js';
import { Skeleton } from './components/ui/index.js';
import { api, ApiRequestError, setUnauthorizedHandler } from './lib/api.js';
import { queryKeys } from './lib/queryKeys.js';
import { ThemeProvider } from './lib/theme.js';
import { LoginPage } from './pages/LoginPage.js';
import { TodayPage } from './pages/TodayPage.js';

const ProofPage = lazy(() => import('./pages/ProofPage.js').then((m) => ({ default: m.ProofPage })));
const VisionPage = lazy(() => import('./pages/VisionPage.js').then((m) => ({ default: m.VisionPage })));
const HabitDetailPage = lazy(() =>
  import('./pages/HabitDetailPage.js').then((m) => ({ default: m.HabitDetailPage })),
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage.js').then((m) => ({ default: m.SettingsPage })),
);
const StyleguidePage = lazy(() =>
  import('./pages/StyleguidePage.js').then((m) => ({ default: m.StyleguidePage })),
);

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (failureCount, error) => {
          if (error instanceof ApiRequestError && error.status >= 400 && error.status < 500) {
            return false;
          }
          return failureCount < 1;
        },
      },
    },
  });
}

function PageFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-44 w-full" />
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => (await api.auth.me()).user,
    retry: false,
  });

  if (meQuery.isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 p-6">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (meQuery.isError || !meQuery.data) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  useEffect(() => {
    setUnauthorizedHandler(() => {
      queryClient.removeQueries({ queryKey: queryKeys.me });
      navigate('/login', { replace: true });
    });
  }, [queryClient, navigate]);

  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        {import.meta.env.DEV && <Route path="/styleguide" element={<StyleguidePage />} />}
        <Route
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<TodayPage />} />
          <Route path="/vision" element={<VisionPage />} />
          <Route path="/proof" element={<ProofPage key="habit" type="habit" />} />
          <Route path="/habits/:id" element={<HabitDetailPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export function App() {
  const queryClient = createQueryClient();

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </QueryClientProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
