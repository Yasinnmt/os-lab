import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { ComparisonPage } from '@/features/scheduling/pages/ComparisonPage';
import { DashboardPage } from '@/features/scheduling/pages/DashboardPage';
import { ReferencePage } from '@/features/scheduling/pages/ReferencePage';
import { ScenariosPage } from '@/features/scheduling/pages/ScenariosPage';
import { SchedulingLabPage } from '@/features/scheduling/pages/SchedulingLabPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/scheduling" element={<SchedulingLabPage />} />
        <Route path="/comparison" element={<ComparisonPage />} />
        <Route path="/scenarios" element={<ScenariosPage />} />
        <Route path="/reference" element={<ReferencePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
