import { useState } from 'react';

import { WorkspaceShell } from '@/features/workspace/components/WorkspaceShell';
import { DoctorModule } from '@/features/workspace/modules/DoctorModule';
import { HospitalAdminModule } from '@/features/workspace/modules/HospitalAdminModule';
import { LabOcrModule } from '@/features/workspace/modules/LabOcrModule';
import { MonitoringModule } from '@/features/workspace/modules/MonitoringModule';
import { NurseMedicationModule } from '@/features/workspace/modules/NurseMedicationModule';
import { OverviewModule } from '@/features/workspace/modules/OverviewModule';
import { PatientPortalModule } from '@/features/workspace/modules/PatientPortalModule';
import { ReceptionWardModule } from '@/features/workspace/modules/ReceptionWardModule';
import { ReferralRagModule } from '@/features/workspace/modules/ReferralRagModule';
import { ResearchModule } from '@/features/workspace/modules/ResearchModule';
import { SuperAdminModule } from '@/features/workspace/modules/SuperAdminModule';
import { VoiceHandoffModule } from '@/features/workspace/modules/VoiceHandoffModule';
import type { WorkspaceSectionId } from '@/features/workspace/types';

export default function WorkspaceRoute() {
  const [section, setSection] = useState<WorkspaceSectionId>('overview');

  return (
    <WorkspaceShell activeSection={section} onSelectSection={setSection}>
      {section === 'overview' && <OverviewModule onNavigate={setSection} />}
      {section === 'super-admin' && <SuperAdminModule />}
      {section === 'hospital-admin' && <HospitalAdminModule />}
      {section === 'reception-ward' && <ReceptionWardModule />}
      {section === 'doctor' && <DoctorModule />}
      {section === 'nurse-meds' && <NurseMedicationModule />}
      {section === 'monitoring' && <MonitoringModule />}
      {section === 'lab-ocr' && <LabOcrModule />}
      {section === 'voice-handoff' && <VoiceHandoffModule />}
      {section === 'patient-portal' && <PatientPortalModule />}
      {section === 'referral-rag' && <ReferralRagModule />}
      {section === 'research' && <ResearchModule />}
    </WorkspaceShell>
  );
}
