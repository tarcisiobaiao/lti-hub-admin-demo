import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import { DemoModeProvider } from "@/contexts/DemoModeContext";
import { PreviewPlayerProvider } from "@/contexts/PreviewPlayerContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { P } from "@/lib/permissions";
import Dashboard from "@/pages/Dashboard";
import Institutions from "@/pages/Institutions";
import Platforms from "@/pages/Platforms";
import Disciplines from "@/pages/Disciplines";
import Courses from "@/pages/Courses";
import UsersPage from "@/pages/UsersPage";
import Grades from "@/pages/Grades";
import Logs from "@/pages/Logs";
import Metrics from "@/pages/Metrics";
import Students from "@/pages/Students";
import Assessments from "@/pages/Assessments";
import Partners from "@/pages/Partners";
import Preview from "@/pages/Preview";
import StudentPreview from "@/pages/StudentPreview";
import Settings from "@/pages/Settings";
import Roles from "@/pages/Roles";
import NotFound from "@/pages/NotFound";
import { StudentLayout } from "@/components/layout/StudentLayout";
import LtiPlayer from "@/pages/lti/LtiPlayer";
import LtiAssessment from "@/pages/lti/LtiAssessment";
import LtiAssessmentResult from "@/pages/lti/LtiAssessmentResult";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" disableTransitionOnChange>
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <DemoModeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <PreviewPlayerProvider>
            <Routes>
              <Route element={<AppLayout />}>
                {/* Shared routes — all authenticated users */}
                <Route path="/" element={<Dashboard />} />
                <Route path="/disciplines" element={<Disciplines />} />
                <Route path="/grades" element={<Grades />} />
                <Route path="/students" element={<Students />} />
                <Route path="/assessments" element={<Assessments />} />
                <Route path="/preview" element={<Preview />} />

                {/* Permission-gated routes */}
                <Route element={<ProtectedRoute requires={P.COURSES_VIEW} />}>
                  <Route path="/courses" element={<Courses />} />
                </Route>
                <Route element={<ProtectedRoute requires={P.ENROLLMENTS_VIEW} />}>
                  <Route path="/users" element={<UsersPage />} />
                </Route>
                <Route element={<ProtectedRoute requires={P.METRICS_VIEW} />}>
                  <Route path="/metrics" element={<Metrics />} />
                </Route>
                <Route element={<ProtectedRoute requires={P.INSTITUTIONS_VIEW} />}>
                  <Route path="/institutions" element={<Institutions />} />
                </Route>
                <Route element={<ProtectedRoute requires={P.PARTNERS_VIEW} />}>
                  <Route path="/partners" element={<Partners />} />
                </Route>
                <Route element={<ProtectedRoute requires={P.PLATFORMS_VIEW} />}>
                  <Route path="/platforms" element={<Platforms />} />
                </Route>
                <Route element={<ProtectedRoute requires={P.LOGS_VIEW} />}>
                  <Route path="/logs" element={<Logs />} />
                </Route>
                <Route element={<ProtectedRoute requires={P.SETTINGS_MANAGE} />}>
                  <Route path="/settings" element={<Settings />} />
                </Route>
                <Route element={<ProtectedRoute requires={P.ROLES_VIEW} />}>
                  <Route path="/roles" element={<Roles />} />
                </Route>
              </Route>

              {/* Student LTI routes — separate layout, no admin sidebar */}
              <Route element={<StudentLayout />}>
                <Route path="/student-preview" element={<StudentPreview />} />
                <Route path="/lti/player/:enrollmentId/:lessonId" element={<LtiPlayer />} />
                <Route path="/lti/assessment/:enrollmentId/:assessmentId" element={<LtiAssessment />} />
                <Route path="/lti/assessment-result/:enrollmentId/:assessmentId" element={<LtiAssessmentResult />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
            </PreviewPlayerProvider>
          </BrowserRouter>
        </TooltipProvider>
        </DemoModeProvider>
      </QueryClientProvider>
    </AuthProvider>
  </ThemeProvider>
);

export default App;
