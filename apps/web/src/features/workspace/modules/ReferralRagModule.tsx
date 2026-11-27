import { useState } from 'react';

import { Card, SectionHeader } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { useWorkspace, type RagAnswer } from '../store';
import type { Patient, ReferralGrant } from '../types';

export function ReferralRagModule() {
  const { referrals, redeemReferral, revokeReferral, askScopedRag } = useWorkspace();
  const [tokenInput, setTokenInput] = useState('REF-APEX-2026-9941');
  const [redeemResult, setRedeemResult] = useState<{
    ok: boolean;
    message: string;
    grant?: ReferralGrant;
    patient?: Patient;
  } | null>(null);

  const [question, setQuestion] = useState('What medications were prescribed and any allergies?');
  const [ragAnswer, setRagAnswer] = useState<RagAnswer | null>(null);

  function handleRedeem(tok?: string) {
    const t = tok ?? tokenInput;
    setTokenInput(t);
    const res = redeemReferral(t);
    setRedeemResult(res);
    setRagAnswer(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Secure Referral & Citation-Backed Clinical RAG"
        subtitle="Redeem an expiring referral token to view scoped patient history and query the grounded RAG assistant."
        right={<StatusBadge label="Scoped Consent Enforced" tone="info" />}
      />

      <Card title="Redeem Referral Token / QR" subtitle="Try valid, expired, or revoked tokens to verify access boundaries">
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleRedeem('REF-APEX-2026-9941')}
              className="rounded-lg border border-emerald-700/30 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 dark:bg-[#123b2c] dark:text-emerald-200">
              ✓ Valid Token (REF-APEX-2026-9941)
            </button>
            <button
              type="button"
              onClick={() => handleRedeem('REF-EXPIRED-0001')}
              className="rounded-lg border border-red-700/30 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-900 transition-colors hover:bg-red-100 dark:bg-red-950/60 dark:text-red-200">
              ✕ Test Expired Token
            </button>
          </div>

          <div className="flex gap-2.5">
            <input
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Enter referral token"
              className="flex-1 rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 font-mono text-xs text-[#13231d] outline-none focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]"
            />
            <button
              type="button"
              onClick={() => handleRedeem()}
              className="rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
              Redeem
            </button>
          </div>

          {redeemResult && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                redeemResult.ok
                  ? 'border-emerald-700/35 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : 'border-red-700/35 bg-red-50 text-red-900 dark:bg-red-950/50 dark:text-red-200'
              }`}>
              {redeemResult.message}
            </div>
          )}
        </div>
      </Card>

      {redeemResult?.ok && redeemResult.patient && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card
            title={`Scoped Record · ${redeemResult.patient.name}`}
            subtitle={`MRN ${redeemResult.patient.mrn} · Purpose: ${redeemResult.grant?.purpose}`}>
            <div className="flex flex-col gap-1.5">
              <div className="text-xs text-[#42554c] dark:text-[#b9cbc2]">Diagnosis: {redeemResult.patient.diagnosis}</div>
              <div className="text-xs text-[#42554c] dark:text-[#b9cbc2]">
                Allergies: {redeemResult.patient.allergies.join(', ') || 'NKDA'}
              </div>
              <div className="text-xs text-[#52655b] dark:text-[#9cb0a5]">
                Attending: {redeemResult.patient.attendingDoctor} · Expires {redeemResult.grant?.expiresAt}
              </div>
            </div>
          </Card>

          <Card title="Scoped Clinical RAG Assistant" subtitle="Answers only from permitted encounter records; abstains when evidence is missing">
            <div className="flex flex-col gap-3.5">
              <div className="flex flex-wrap gap-1.5">
                {[
                  'What medications were prescribed?',
                  'Any allergies documented?',
                  'Show latest lab report values',
                  'Latest NEWS2 vitals?',
                  'What is their home address?',
                ].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setQuestion(q);
                      setRagAnswer(askScopedRag(redeemResult.patient!.id, q));
                    }}
                    className="rounded-lg border border-[#dce5df] bg-[#f6f8f7] px-2.5 py-1.5 text-[11px] font-medium text-[#13231d] transition-colors hover:border-emerald-600/50 dark:border-[#30443a] dark:bg-[#192622] dark:text-[#edf5f1]">
                    {q}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask a clinical question..."
                  className="flex-1 rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 text-xs text-[#13231d] outline-none focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]"
                />
                <button
                  type="button"
                  onClick={() => setRagAnswer(askScopedRag(redeemResult.patient!.id, question))}
                  className="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950">
                  Ask
                </button>
              </div>

              {ragAnswer && (
                <div
                  className={`rounded-xl border p-4 ${
                    ragAnswer.abstained
                      ? 'border-amber-700/40 bg-amber-50 dark:bg-amber-950/40'
                      : 'border-emerald-700/40 bg-emerald-50 dark:bg-[#123b2c]'
                  }`}>
                  <StatusBadge
                    label={ragAnswer.abstained ? 'ABSTAINED · Evidence Unavailable' : 'CITED ANSWER'}
                    tone={ragAnswer.abstained ? 'warning' : 'success'}
                  />
                  <p className="mt-2.5 text-xs leading-5 text-[#13231d] dark:text-[#edf5f1]">{ragAnswer.answer}</p>
                  {ragAnswer.citations.length > 0 && (
                    <div className="mt-2.5 border-t border-[#dce5df] pt-2 dark:border-[#30443a]">
                      <div className="text-[11px] font-bold text-[#52655b] dark:text-[#9cb0a5]">Sources:</div>
                      {ragAnswer.citations.map((c, idx) => (
                        <div key={idx} className="mt-0.5 font-mono text-[11px] text-emerald-800 dark:text-emerald-300">
                          • {c}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      <Card title="Active Referral Grants" subtitle="Revoke a grant at any time to block further redemption">
        <div className="flex flex-col gap-2.5">
          {referrals.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3.5 py-2.5 dark:border-[#30443a] dark:bg-[#192622]">
              <div>
                <div className="font-mono text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{r.token}</div>
                <div className="mt-0.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                  To {r.recipientName} ({r.recipientEmail}) · Expires {r.expiresAt}
                </div>
              </div>
              {r.revoked ? (
                <StatusBadge label="REVOKED" tone="critical" />
              ) : (
                <button
                  type="button"
                  onClick={() => revokeReferral(r.id)}
                  className="rounded-lg border border-red-700/40 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
