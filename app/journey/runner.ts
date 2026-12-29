import { execute } from "../lab";
import { harness, report, type Report } from "../../course/journey/system";
import { replayPlan } from "../../course/journey/originals";
import type { Log } from "../../course/engine";
import type { Project } from "../../course/projects";

// A fresh, restricted worker per submitted program. Unmounting cancels
// whichever run is active, including later runs in the stage sequence.
export function integrate(
  id: string,
  log: Log,
  p: Project | undefined,
  done: (raw: string, receipt?: Report) => void,
) {
  let cancel = () => {};
  const plan = replayPlan(id, log, true);
  const check = (receipt: Report) => {
    const step = plan.shift();
    if (!step) {
      done("", receipt);
      return;
    }
    if (step.legacy) {
      receipt.compat.push(step.title);
      check(receipt);
      return;
    }
    if (
      step.error ||
      !step.program ||
      !step.platform ||
      step.platform === "Web"
    ) {
      done(step.title + " · " + (step.error || "Reopen the original build."));
      return;
    }
    cancel = execute(step.platform, step.program, (msg) => {
      if (msg.trim() !== "PASS") {
        done(
          "The saved release of " +
            step.title +
            " failed. Reopen the independent build and check its saved tests. " +
            msg,
        );
        return;
      }
      receipt.tests += step.count || 0;
      receipt.originals.push(step.title + " v" + step.version);
      check(receipt);
    });
  };
  cancel = execute("Python", harness(id, log, p, true), (raw) => {
    const receipt = report(raw, id, true);
    if (!receipt) {
      done(raw);
      return;
    }
    check(receipt);
  });
  return () => cancel();
}
