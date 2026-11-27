import { useState } from 'react';

import { WorkspaceShell } from './components/WorkspaceShell';
import { DoctorModule } from './modules/DoctorModule';
import { HospitalAdminModule } from './modules/HospitalAdminModule';
import { LabOcrModule } from './modules/LabOcrModule';
import { MonitoringModule } from './modules/MonitoringModule';
import { NurseMedicationModule } from './modules/NurseMedicationModule';
import { OverviewModule } from './modules/OverviewModule';
import { PatientPortalModule } from './modules/PatientPortalModule';
import { ReceptionWardModule } from './modules/ReceptionWardModule';
import { ReferralRagModule } from './modules/ReferralRagModule';
import { ResearchModule } from './modules/ResearchModule';
import { SuperAdminModule } from './modules/SuperAdminModule';
import { VoiceHandoffModule } from './modules/VoiceHandoffModule';
import type { WorkspaceSectionId } from './types';

export function WorkspacePage() {
  const [activeSection, setActiveSection] = useState<WorkspaceSectionId>('overview');

  return (
    <WorkspaceShell activeSection={activeSection} onSelectSection={setActiveSection}>
      {activeSection === 'overview' && <OverviewModule onNavigate={setActiveSection} />}
      {activeSection === 'super-admin' && <SuperAdminModule />}
      {activeSection === 'hospital-admin' && <HospitalAdminModule />}
      {activeSection === 'reception-ward' && <ReceptionWardModule />}
      {activeSection === 'doctor' && <DoctorModule />}
      {activeSection === 'nurse-meds' && <NurseMedicationModule />}
      {activeSection === 'monitoring' && <MonitoringModule />}
      {activeSection === 'lab-ocr' && <LabOcrModule />}
      {activeSection === 'voice-handoff' && <VoiceHandoffModule />}
      {activeSection === 'patient-portal' && <PatientPortalModule />}
      {activeSection === 'referral-rag' && <ReferralRagModule />}
      {activeSection === 'research' && <ResearchModule />}
    </WorkspaceShell>
  );
}
