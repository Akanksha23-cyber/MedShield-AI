import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AccountPage } from './features/auth/AccountPage';
import { HomePage } from './features/home/HomePage';
import { WorkspaceProvider } from './features/workspace/store';
import { WorkspacePage } from './features/workspace/WorkspacePage';

export function App() {
  return (
    <WorkspaceProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<AccountPage mode="login" />} />
          <Route path="/forgot-password" element={<AccountPage mode="recovery" />} />
          <Route path="/register-hospital" element={<AccountPage mode="hospital" />} />
          <Route path="/workspace" element={<WorkspacePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </WorkspaceProvider>
  );
}
