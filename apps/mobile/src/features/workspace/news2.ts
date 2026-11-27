export interface News2Input {
  rr: number;
  spo2: number;
  tempC: number;
  systolicBp: number;
  hr: number;
  consciousness: 'Alert' | 'CVPU';
  onSupplementalO2?: boolean;
}

export interface News2Result {
  score: number;
  riskLevel: 'LOW' | 'LOW_MEDIUM' | 'MEDIUM' | 'HIGH';
  hasRedScore: boolean;
  breakdown: Record<string, number>;
}

export function calculateNews2(input: News2Input): News2Result {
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

  const breakdown = {
    rr: rrScore,
    spo2: spo2Score,
    o2: o2Score,
    bp: bpScore,
    hr: hrScore,
    consciousness: consciousnessScore,
    temp: tempScore,
  };

  const score = rrScore + spo2Score + o2Score + bpScore + hrScore + consciousnessScore + tempScore;
  const hasRedScore = Object.values(breakdown).some((v) => v === 3);

  let riskLevel: News2Result['riskLevel'] = 'LOW';
  if (score >= 7) riskLevel = 'HIGH';
  else if (score >= 5) riskLevel = 'MEDIUM';
  else if (hasRedScore) riskLevel = 'LOW_MEDIUM';

  return { score, riskLevel, hasRedScore, breakdown };
}
