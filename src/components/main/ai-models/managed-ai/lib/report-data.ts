import { hexId } from "./deterministic";
import { SEED_DATASETS } from "./seed";
import type { ManagedAiLiveSession, ManagedAiState, ReportDataset } from "./types";

export type TurnIntent = "factCheck" | "audit" | "lookup";

export interface ReportTurn {
  id: string;
  turn: number;
  trace: string;
  time: string;
  question: string;
  answer: string;
  intent: TurnIntent;
  /** Similarity to the comparison dataset, or null when the turn was skipped. */
  similarity: number | null;
  reAsk: boolean;
  hitl: boolean;
}

export interface ReportSession {
  id: string;
  startedAt: string;
  endedAt: string;
  turns: ReportTurn[];
}

type TurnFixture = [question: string, intent: TurnIntent, similarity: number | null, reAsk?: boolean];

const SESSION_FIXTURES: { id: string; start: string; end: string; turns: TurnFixture[] }[] = [
  {
    id: "1df686a7-5347-43be-ad68-acef3e25ba4d",
    start: "2026-12-01T20:48:00.000Z",
    end: "2026-12-01T20:50:00.000Z",
    turns: [
      ["What is the largest planet in our solar system?", "factCheck", null],
      ["Can you audit this answer?", "audit", 71],
      ["Who authored Romeo and Juliet?", "lookup", 82],
    ],
  },
  {
    id: "ae73abc5-da3e-4bfd-b04f-fd5f2dc0939c",
    start: "2026-12-01T09:09:00.000Z",
    end: "2026-12-01T09:09:00.000Z",
    turns: [["Can you audit?", "audit", null]],
  },
  {
    id: "a76b2cb2-e06c-4f1a-88e3-8a1f451efd16",
    start: "2026-12-01T02:42:00.000Z",
    end: "2026-12-01T02:51:00.000Z",
    turns: [
      ["Who authored Romeo and Juliet?", "lookup", 95],
      ["What is the largest planet in our solar system?", "factCheck", 95],
    ],
  },
  {
    id: "a2163001-4630-4564-8d8d-ebd270103d7b",
    start: "2026-11-30T21:53:00.000Z",
    end: "2026-11-30T21:55:00.000Z",
    turns: [
      ["Verify the distance of the moon from earth", "factCheck", null],
      ["Did Brutus kill Julius Caesar?", "factCheck", 54, true],
      ["Who wrote Romeo and Juliet?", "lookup", 95],
    ],
  },
  {
    id: "8f21a4c0-77d1-4b1d-a1e4-3f6b92a0c5d1",
    start: "2026-11-30T15:20:00.000Z",
    end: "2026-11-30T15:41:00.000Z",
    turns: [
      ["Audit the claim that Everest is the tallest mountain", "audit", 62],
      ["Is the Great Wall visible from space?", "factCheck", 48, true],
    ],
  },
  {
    id: "25f1b9d3-0c8e-4a5b-9f31-6d7e0a1b2c3d",
    start: "2026-11-30T14:02:00.000Z",
    end: "2026-11-30T14:02:00.000Z",
    turns: [["Fact-check: water boils at 100C at sea level", "factCheck", 77]],
  },
];

const ANSWERS: Record<TurnIntent, string> = {
  factCheck: "The claim was verified against web search results and the response was corrected where needed.",
  audit: "The critic agent flagged two unsupported statements and the reviser rewrote the answer with citations.",
  lookup: "The answer was returned directly and matched the reference source.",
};

function liveSessionToReport(session: ManagedAiLiveSession): ReportSession {
  return {
    id: session.id,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    turns: session.turns.map((turn) => ({
      id: turn.id,
      turn: turn.turn,
      trace: turn.trace,
      time: turn.time,
      question: turn.question,
      answer: turn.answer,
      intent: "factCheck" as TurnIntent,
      similarity: null,
      reAsk: false,
      hitl: false,
    })),
  };
}

/** Live playground sessions plus deterministic fixtures for the workload. */
export function buildReportSessions(
  workloadId: string,
  liveSessions: ManagedAiLiveSession[] = [],
): ReportSession[] {
  const fromPlayground = liveSessions
    .filter((session) => session.turns.length > 0)
    .map(liveSessionToReport);
  const fixtures = SESSION_FIXTURES.map((fixture) => ({
    id: fixture.id,
    startedAt: fixture.start,
    endedAt: fixture.end,
    turns: fixture.turns.map(([question, intent, similarity, reAsk], index) => {
      const minutes = new Date(fixture.start).getTime() + index * 60_000;
      return {
        id: `${fixture.id}-${index + 1}`,
        turn: index + 1,
        trace: hexId(`${workloadId}-${fixture.id}-${index}`, 32),
        time: new Date(minutes).toISOString(),
        question,
        answer: ANSWERS[intent],
        intent,
        similarity,
        reAsk: Boolean(reAsk),
        hitl: false,
      };
    }),
  }));
  return [...fromPlayground, ...fixtures];
}

export function listWorkloadDatasets(state: ManagedAiState, workloadId: string): ReportDataset[] {
  return [...(state.extraDatasets[workloadId] ?? []), ...SEED_DATASETS];
}
