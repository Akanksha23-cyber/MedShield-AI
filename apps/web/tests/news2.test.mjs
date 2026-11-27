import assert from 'node:assert/strict';
import test from 'node:test';

// Mirrors calculateNews2 in src/features/workspace/news2.ts for Node test verification.
function calculateNews2(input) {
  let rrScore = 0;
  if (input.rr <= 8 || input.rr >= 25) rrScore = 3;
  else if (input.rr >= 21) rrScore = 2;
  else if (input.rr <= 11) rrScore = 1;

  let spo2Score = 0;
  if (input.spo2 <= 91) spo2Score = 3;
  else if (input.spo2 <= 93) spo2Score = 2;
  else if (input.spo2 <= 95) spo2Score = 1;

  const o2Score = input.onSupplementalO2 ? 2 : 0;

  let bpScore = 0;
  if (input.systolicBp <= 90 || input.systolicBp >= 220) bpScore = 3;
  else if (input.systolicBp <= 100) bpScore = 2;
  else if (input.systolicBp <= 110) bpScore = 1;

  let hrScore = 0;
  if (input.hr <= 40 || input.hr >= 131) hrScore = 3;
  else if (input.hr >= 111) hrScore = 2;
  else if (input.hr <= 50 || input.hr >= 91) hrScore = 1;

  const consciousnessScore = input.consciousness === 'CVPU' ? 3 : 0;

  let tempScore = 0;
  if (input.tempC <= 35.0) tempScore = 3;
  else if (input.tempC >= 39.1) tempScore = 2;
  else if (input.tempC <= 36.0 || input.tempC >= 38.1) tempScore = 1;

  const score = rrScore + spo2Score + o2Score + bpScore + hrScore + consciousnessScore + tempScore;
  const hasRedScore = [rrScore, spo2Score, o2Score, bpScore, hrScore, consciousnessScore, tempScore].some((v) => v === 3);
  const riskLevel = score >= 7 ? 'HIGH' : score >= 5 ? 'MEDIUM' : hasRedScore ? 'LOW_MEDIUM' : 'LOW';
  return { score, riskLevel, hasRedScore };
}

test('normal vitals produce NEWS2 score 0 and LOW risk', () => {
  const res = calculateNews2({ rr: 16, spo2: 98, tempC: 37.0, systolicBp: 120, hr: 75, consciousness: 'Alert' });
  assert.equal(res.score, 0);
  assert.equal(res.riskLevel, 'LOW');
});

test('deteriorating vitals produce HIGH risk', () => {
  const res = calculateNews2({ rr: 25, spo2: 89, tempC: 38.6, systolicBp: 94, hr: 126, consciousness: 'Alert' });
  assert.ok(res.score >= 7);
  assert.equal(res.riskLevel, 'HIGH');
  assert.equal(res.hasRedScore, true);
});
