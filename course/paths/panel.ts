export const thesis = {
  claim: "Falsifiable claim and predicted result",
  priorArt: "Closest prior work, persistent identifier and specific difference",
  protocol: "Clean start, exact rerun command and independent baseline",
  threshold: "Metric, uncertainty and predeclared acceptance margin",
  contribution: "Original contribution, adverse result and limits of the claim",
};
export type Statement = Record<keyof typeof thesis, string>;
export type Exchange = {
  reviewer: number;
  at: number;
  expertise: string;
  replication: string;
  observation: string;
  question: string;
  reply?: string;
  answered?: number;
};
export type PanelRecord = {
  protocol?: 2;
  statement?: Statement;
  exchanges?: Exchange[];
};
