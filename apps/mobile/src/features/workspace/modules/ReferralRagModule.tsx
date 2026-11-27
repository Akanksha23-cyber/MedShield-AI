import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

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
    <View className="gap-6">
      <SectionHeader
        title="Secure Referral & Citation-Backed Clinical RAG"
        subtitle="Redeem an expiring referral token to view scoped patient history and query the grounded RAG assistant."
        right={<StatusBadge label="Scoped Consent Enforced" tone="info" />}
      />

      <Card title="Redeem Referral Token / QR" subtitle="Try valid, expired, or revoked tokens to verify access boundaries">
        <View className="gap-3.5">
          <View className="flex-row flex-wrap gap-2">
            <Pressable
              onPress={() => handleRedeem('REF-APEX-2026-9941')}
              className="rounded-lg border border-emerald-700/30 bg-emerald-50 px-3 py-1.5 web:transition-colors web:hover:bg-emerald-100 dark:bg-[#123b2c]">
              <Text className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">✓ Valid Token (REF-APEX-2026-9941)</Text>
            </Pressable>
            <Pressable
              onPress={() => handleRedeem('REF-EXPIRED-0001')}
              className="rounded-lg border border-red-700/30 bg-red-50 px-3 py-1.5 web:transition-colors web:hover:bg-red-100 dark:bg-red-950/60">
              <Text className="text-xs font-semibold text-red-900 dark:text-red-200">✕ Test Expired Token</Text>
            </Pressable>
          </View>

          <View className="flex-row gap-2.5">
            <TextInput
              value={tokenInput}
              onChangeText={setTokenInput}
              placeholder="Enter referral token"
              placeholderTextColor="#788c80"
              className="flex-1 rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 font-mono text-xs text-[#13231d] focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]"
            />
            <Pressable
              onPress={() => handleRedeem()}
              className="justify-center rounded-xl bg-emerald-700 px-5 py-2.5 web:shadow-sm web:transition-colors web:hover:bg-emerald-800 dark:bg-emerald-400">
              <Text className="text-xs font-bold text-white dark:text-emerald-950">Redeem</Text>
            </Pressable>
          </View>

          {redeemResult && (
            <View
              className={`rounded-xl border px-3.5 py-2.5 ${
                redeemResult.ok
                  ? 'border-emerald-700/35 bg-emerald-50 dark:bg-emerald-950/50'
                  : 'border-red-700/35 bg-red-50 dark:bg-red-950/50'
              }`}>
              <Text
                className={`text-xs font-semibold ${
                  redeemResult.ok ? 'text-emerald-900 dark:text-emerald-200' : 'text-red-900 dark:text-red-200'
                }`}>
                {redeemResult.message}
              </Text>
            </View>
          )}
        </View>
      </Card>

      {redeemResult?.ok && redeemResult.patient && (
        <View className="gap-5 lg:flex-row">
          <View className="flex-1">
            <Card
              title={`Scoped Record · ${redeemResult.patient.name}`}
              subtitle={`MRN ${redeemResult.patient.mrn} · Purpose: ${redeemResult.grant?.purpose}`}>
              <View className="gap-1.5">
                <Text className="text-xs text-[#42554c] dark:text-[#b9cbc2]">
                  Diagnosis: {redeemResult.patient.diagnosis}
                </Text>
                <Text className="text-xs text-[#42554c] dark:text-[#b9cbc2]">
                  Allergies: {redeemResult.patient.allergies.join(', ') || 'NKDA'}
                </Text>
                <Text className="text-xs text-[#52655b] dark:text-[#9cb0a5]">
                  Attending: {redeemResult.patient.attendingDoctor} · Expires {redeemResult.grant?.expiresAt}
                </Text>
              </View>
            </Card>
          </View>

          <View className="flex-1">
            <Card title="Scoped Clinical RAG Assistant" subtitle="Answers only from permitted encounter records; abstains when evidence is missing">
              <View className="gap-3.5">
                <View className="flex-row flex-wrap gap-1.5">
                  {[
                    'What medications were prescribed?',
                    'Any allergies documented?',
                    'Show latest lab report values',
                    'Latest NEWS2 vitals?',
                    'What is their home address?',
                  ].map((q) => (
                    <Pressable
                      key={q}
                      onPress={() => {
                        setQuestion(q);
                        setRagAnswer(askScopedRag(redeemResult.patient!.id, q));
                      }}
                      className="rounded-lg border border-[#dce5df] bg-[#f6f8f7] px-2.5 py-1.5 web:transition-colors web:hover:border-emerald-600/50 dark:border-[#30443a] dark:bg-[#192622]">
                      <Text className="text-[11px] font-medium text-[#13231d] dark:text-[#edf5f1]">{q}</Text>
                    </Pressable>
                  ))}
                </View>

                <View className="flex-row gap-2">
                  <TextInput
                    value={question}
                    onChangeText={setQuestion}
                    placeholder="Ask a clinical question..."
                    placeholderTextColor="#788c80"
                    className="flex-1 rounded-xl border border-[#b6c8bf] bg-white px-3.5 py-2.5 text-xs text-[#13231d] focus:border-emerald-600 dark:border-[#526d60] dark:bg-[#192622] dark:text-[#edf5f1]"
                  />
                  <Pressable
                    onPress={() => setRagAnswer(askScopedRag(redeemResult.patient!.id, question))}
                    className="justify-center rounded-xl bg-emerald-700 px-4 py-2.5 web:transition-colors web:hover:bg-emerald-800 dark:bg-emerald-400">
                    <Text className="text-xs font-bold text-white dark:text-emerald-950">Ask</Text>
                  </Pressable>
                </View>

                {ragAnswer && (
                  <View
                    className={`rounded-xl border p-4 ${
                      ragAnswer.abstained
                        ? 'border-amber-700/40 bg-amber-50 dark:bg-amber-950/40'
                        : 'border-emerald-700/40 bg-emerald-50 dark:bg-[#123b2c]'
                    }`}>
                    <StatusBadge
                      label={ragAnswer.abstained ? 'ABSTAINED · Evidence Unavailable' : 'CITED ANSWER'}
                      tone={ragAnswer.abstained ? 'warning' : 'success'}
                    />
                    <Text className="mt-2.5 text-xs leading-5 text-[#13231d] dark:text-[#edf5f1]">{ragAnswer.answer}</Text>
                    {ragAnswer.citations.length > 0 && (
                      <View className="mt-2.5 border-t border-[#dce5df] pt-2 dark:border-[#30443a]">
                        <Text className="text-[11px] font-bold text-[#52655b] dark:text-[#9cb0a5]">Sources:</Text>
                        {ragAnswer.citations.map((c, idx) => (
                          <Text key={idx} className="mt-0.5 font-mono text-[11px] text-emerald-800 dark:text-emerald-300">
                            • {c}
                          </Text>
                        ))}
                      </View>
                    )}
                  </View>
                )}
              </View>
            </Card>
          </View>
        </View>
      )}

      <Card title="Active Referral Grants" subtitle="Revoke a grant at any time to block further redemption">
        <View className="gap-2.5">
          {referrals.map((r) => (
            <View key={r.id} className="flex-row flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dce5df] bg-[#f6f8f7] px-3.5 py-2.5 dark:border-[#30443a] dark:bg-[#192622]">
              <View>
                <Text className="font-mono text-xs font-bold text-[#13231d] dark:text-[#edf5f1]">{r.token}</Text>
                <Text className="mt-0.5 text-[11px] text-[#52655b] dark:text-[#9cb0a5]">
                  To {r.recipientName} ({r.recipientEmail}) · Expires {r.expiresAt}
                </Text>
              </View>
              {r.revoked ? (
                <StatusBadge label="REVOKED" tone="critical" />
              ) : (
                <Pressable
                  onPress={() => revokeReferral(r.id)}
                  className="rounded-lg border border-red-700/40 bg-red-50 px-3 py-1.5 dark:bg-red-950/50">
                  <Text className="text-xs font-semibold text-red-700 dark:text-red-300">Revoke</Text>
                </Pressable>
              )}
            </View>
          ))}
        </View>
      </Card>
    </View>
  );
}
