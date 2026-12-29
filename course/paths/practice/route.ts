import { replayModel, type Runs } from "./runtime.ts";
import { vault, invoke, payoff, chain, bisect, study } from "./depth.ts";
import { contract, design } from "./design.ts";
import {
  serving,
  vector,
  entropy,
  causal,
  timeline,
  syncProject,
  uiTest,
} from "./special.ts";
import { acceptance } from "./acceptance.ts";
import { shell, debug, packages, git } from "./system.ts";
import { literacy, language, vm, test, staticCheck } from "./code.ts";
import { canvas, web, service, builder, flow } from "./product.ts";
import {
  resources,
  delivery,
  metrics,
  access,
  scan,
  transaction,
} from "./operations.ts";
import { research, retrieval, toolCall, patch, evaluate, train } from "./ai.ts";
import {
  table,
  arrays,
  graph,
  ontology,
  solver,
  experiment,
  defense,
} from "./science.ts";
import { image, timecode, spatial, dynamics, tokens } from "./media.ts";
import {
  schema,
  merge,
  attention,
  publication,
  queue,
  parallel,
} from "./advanced.ts";
import {
  executeModel,
  must,
  same,
  type Subject,
  type Model,
} from "./machine.ts";
export { executeModel, type Model };
const blocks = {
  "1": vault,
  "2": invoke,
  "3": payoff,
  "4": chain,
  "5": bisect,
  "6": study,
  i: serving,
  e: vector,
  z: entropy,
  l: causal,
  u: timeline,
  j: syncProject,
  o: uiTest,
  S: shell,
  D: debug,
  P: packages,
  G: git,
  L: literacy,
  X: language,
  V: vm,
  T: test,
  Y: staticCheck,
  C: canvas,
  W: web,
  H: service,
  B: builder,
  F: flow,
  R: resources,
  U: delivery,
  M: metrics,
  A: access,
  K: scan,
  J: transaction,
  Q: research,
  N: retrieval,
  I: toolCall,
  Z: patch,
  E: evaluate,
  O: train,
  d: table,
  a: arrays,
  g: graph,
  h: ontology,
  s: solver,
  r: experiment,
  b: defense,
  p: image,
  t: timecode,
  v: spatial,
  y: dynamics,
  k: tokens,
  f: schema,
  m: merge,
  n: attention,
  c: publication,
  q: queue,
  w: parallel,
};
// Each space-delimited entry corresponds to the stable, one-based item number on its board.
// Read left to right. Each capability builds through guided use, repair and transfer.
const boards: Record<string, string> = {
  t01: "S SP SP PS SR S Sa SA Sd AS H df P PS SP Rw RS",
  t02: "L L L L L L L L L L L LY Lf L L L L T V D L L",
  t03: "DS DG DT DY DW DV DG DW DU Da Dd SG DZ DP Dy DR",
  t04: "XT XW XY WC CW Jd XY XV XV XT XY XH XW XW Xf XH XT aX Xa aX Xd XY XF XF X Vy V VX hs V AJ Vs Vy",
  t05: "Gm GU SG GS UG Gm mG GP Gc GU UG Gc gU RS PR",
  t06: "PS SP PG PU PR PT PU PG PT PD PU PT PK PH P PS Pw Pg PW PV Pg PU PS",
  t07: "NdE NfQ pN QN dN QNE NQc aN Nf pN Nk NI NE IE Er",
  t08: "ZGT ZSA ZTY ZDG Zm ZU ZAT SZ gZ GZ AZ ZG NZ ZR DZ ZU YZ gN Zm TZ ZT SZ",
  t09: "BAH BW BG WC CB Cp BJU CW WC BF BW Bd dB Ff FH FB FA FW NI IN gI IF",
  t10: "WT WT WC Wf WY W WT Wp C CW CW WC WA CT Wm W WF Wf fT da v vy vw yt ty",
  t11: "HT HA Hf Hf HJ HT HJ HA Hf HJ HT HY H Hf Hf FH HF fH Hf HT Hf HA fH fY HR",
  t12: "Jd JT Jd JA JU df JF Jw FJ g dN Nd dw da dM Md AJ JF JG fJ Jf Jd JU UJ Jd JA",
  t13: "WC WT Wm WF WU WC WP WA AW WU Wv UW WF vy vy vy vC vy yF Sy yV",
  t14: "C Cg gC g gC gS gh gA hg gF gU gG cg cm cU cS gq gc gh Fg",
  t15: "T TD Tf TW TW WT WT WH WT WT TY TD TV RT fH Mw Mq qM WD WD DV VD DV MU KM TY CY KY Y YT TE TZ",
  t16: "AT AH KU EK AI IA AS AH RA AR AU UG KP PK KZ KT KP KR KS KU dK Af gA",
  t17: "RA RU RM RH UR RU RP RM RU RS RP RF PR RM RU RU RA AR RP FR PR RS RT",
  t18: "UT UG UP UT UR GU Fg FJ Fw Fq FH Fg gF FU M Ma Mq qM Md MU ME MU UE Mw",
  t19: "a da da aO aV aM da Ma dE EO EO OE ar rO rO aE Ea Er dw df fd fd df",
  t20: "Oa OE OT Oa On OU kO dk k kw Ok EO wO Ow w wa wO fO OE wE Or OE OM wq",
  t21: "If If Ik IN IE NI IA AI Ik cK kI IN kw wI wk IE NI WB BW IN Ng NF EN na aN Nd NI Ng Nd Nw NJ gN Ng df fd pd fd gI IZ IF Af fI IZ Ig IN Id If Ig RI FI IT IZ Ig AI",
  t22: "Er ET EO NE EI ET IM ME ME NE Ed Er dE Ed RU UR FO dM pa p vp pv pv pv tE ta tM pC Cp pC pO pg pO tp ty t yO Oy yw yq vy yv q qy yq",
  t23: "VX VT XV fV Vg V VR Mw wM wO wq w gs sT sg sT sh hs hs s gs sE g ga hg gh h gd gh dg sq s y",
  t24: "Q Qg Qc Qd Qc Qf Qd Qf NQ QE Qg gQ Qg gQ Qc cQ c cg cS cD cr cG cU GU cP",
  x01: "N NI Nk AN fN fI N NE gF NE k d p t QN Qc ZT Z DZ da IE If AI Ng Ig NQ Er Er kI EN Ad AI TE aT",
  x02: "SZ gZ DZ Tf gZ gU AZ ZG Z GZ TZ TE DZ Gm cG rE",
  x03: "G SG GS Gc GU G mG ZG GK Gm mG G GS GT UG GP gG Gm UG gG GmU",
  x04: "g Hg gH FJ Hf gA gH gZ mF RF AJ mF g PT rq gT mU WT",
  x05: "gs hs g a O aO y ar a rE Os aO k g w rE r q",
  x06: "O On pa yO yk n nk aO Or EO Oy gO wE ya pt yO EO OE OT Or hO",
  x07: "g V Vh s w VX wq mF mJ FU sT h hs s gs Er sE gU y rE Oy yq yO EO qy In Vs Qr",
  x08: "S L GT WH gT UM NO gF mU Or Qr rb",
  x09: "gr Q Qr Es r yO IE UT Er rE r cU Qr br cG",
  x10: "SP XD XT Gm P BG Jd T RU MU Oa rb",
  x11: "SZ fT gA ZG TZ Gm Er ZU",
  defense: "rb",
};
export const stages = ["Build", "Repair", "Transfer"];
export function original(o: Subject) {
  const [board, no] = o.id.split("-");
  const codes = boards[board]?.split(" ")[Number(no || 1) - 1];
  must(codes, "No operation map for " + o.id);
  const direct: Record<string, string> = {
    "t09-01": "Bj",
    "t09-02": "Bj",
    "t09-03": "Bj",
    "t09-07": "Bj",
    "t10-24": "uC",
    "t10-25": "uC",
    "t22-34": "pu",
    "t22-35": "pu",
    "x05-13": "z",
    "x05-16": "lr",
    "x09-05": "lr",
  };
  const key = Number(no);
  const plan =
    direct[o.id] ??
    (board === "t21" && key >= 11 && key <= 17
      ? "iI"
      : board === "t21" && key >= 24 && key <= 31
        ? "eN"
        : board === "t15" && key >= 6 && key <= 10
          ? "oT"
          : codes);
  return [...plan, "!"].map((code) => {
    if (code === "!") return { code, create: acceptance };
    const create = blocks[code as keyof typeof blocks];
    must(create, "No application for " + o.id + " · " + code);
    return { code, create };
  });
}
// Only use the original assignment map to recognize past work and replay old records.
export function route(o: Subject) {
  const { codes } = contract(o);
  return [...codes, "!", "@"].map((code) => {
    const create =
      code === "!"
        ? acceptance
        : code === "@"
          ? design
          : blocks[code as keyof typeof blocks];
    must(create, "Unknown exercise " + o.id + " " + code);
    return { code, create };
  });
}
export function lesson(
  o: Subject,
  step: number,
  prior = false,
  legacy = prior,
) {
  const units = prior ? original(o) : route(o);
  must(
    Number.isInteger(step) && step >= 0 && step < units.length * 3,
    "Unknown operation",
  );
  const unit = units[Math.floor(step / 3)];
  return unit.create(o, step % 3, legacy);
}
// Synchronous progress checks revalidate recorded output, never execute imported code.
function replay(
  o: Subject,
  step: number,
  source: string,
  run: Runs[number] | undefined,
  prior = false,
  legacy = prior,
) {
  const m = lesson(o, step, prior, legacy);
  const result = replayModel(m, source, run);
  if (
    result.pass ||
    legacy ||
    run !== undefined ||
    !(
      m.wholeLine ||
      m.file.endsWith(".rule") ||
      m.file.endsWith(".spec") ||
      m.file === "input.json"
    )
  )
    return result;
  // Older exports required several predictions and additional trial commands.
  return executeModel(lesson(o, step, false, true), source);
}
export function certify(
  o: Subject,
  solutions: unknown,
  prior = false,
  runs?: Runs,
  legacy = prior,
) {
  must(
    Array.isArray(solutions) &&
      solutions.length === (prior ? original(o) : route(o)).length * 3,
    "Complete every build, repair and transfer.",
  );
  return Array.from(solutions, (source, index) => {
    const m = lesson(o, index, prior, legacy);
    const run = runs?.[index];
    const result = replay(o, index, source, run, prior, legacy);
    must(result.pass, "Replay failed on " + m.title + " · " + stages[m.stage]);
    return {
      scenario: m.title,
      stage: stages[m.stage],
      source,
      effect: result.state,
      ...(run ? { run } : {}),
    };
  });
}
export function completed(o: Subject, sources: unknown, runs?: Runs) {
  if (!Array.isArray(sources)) return 0;
  let i = 0;
  while (
    i < route(o).length * 3 &&
    i < sources.length &&
    typeof sources[i] === "string" &&
    replay(o, i, sources[i], runs?.[i]).pass
  )
    i++;
  return i;
}
export function inspectBench(o: Subject, payload: any) {
  must(
    payload?.lesson === o.id &&
      ["workshop-1", "workshop-2", "workshop-3"].includes(payload.format) &&
      Array.isArray(payload.tasks),
    "Open a practice archive for this lesson.",
  );
  const result = certify(
    o,
    payload.tasks.map((r: any) => r?.source),
    payload.format === "workshop-1",
    payload.tasks.map((r: any) => r?.run),
    payload.format !== "workshop-3",
  );
  // Early workshop-3 downloads could include an older rule worksheet
  // whose effect recorded the entire trial history. Verify that history
  // under its original rubric only when reading such a download.
  if (payload.format === "workshop-3") {
    for (const [step, task] of result.entries()) {
      const recorded = payload.tasks[step]?.effect;
      if (
        !task.run &&
        recorded?.tested > 1 &&
        "tested" in task.effect &&
        task.effect.tested === 1 &&
        typeof task.source === "string" &&
        /^trial\s/m.test(task.source)
      ) {
        const prior = lesson(o, step, false, true);
        if (prior.file.endsWith(".rule")) {
          const historical = executeModel(prior, task.source);
          if (historical.pass) task.effect = historical.state;
        }
      }
    }
  }
  must(same(result, payload.tasks), "Recorded effects differ from the replay.");
  return result.length;
}
