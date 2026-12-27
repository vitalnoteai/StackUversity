export type Trace = {
  s: number;
  title: string;
  why: string;
  analogy: string;
  prompt: string;
  a: [string, number, string];
  b: [string, number, string];
  claim: string;
  alternatives: string[];
};
const t: Trace[] = [];
function task(
  s: number,
  title: string,
  why: string,
  analogy: string,
  prompt: string,
  a: Trace["a"],
  b: Trace["b"],
  claim: string,
  ...alternatives: string[]
) {
  t.push({ s, title, why, analogy, prompt, a, b, claim, alternatives });
}
task(
  1,
  "Trace a Python call into a library",
  "Library code can look enormous. Follow the value across a function boundary instead of reading every file. In a call like F.relu(x), F is a short name for a module. The module’s function may delegate again. ReLU keeps positive numbers and replaces negative numbers with zero.",
  "Follow a lab request from the order-entry screen to the department that performs it.",
  "Find the call in the ReLU module and the line in its functional implementation that actually delegates the ordinary, out-of-place operation. Start with activation.py, then search for relu in functional.py.",
  [
    "nn/modules/activation.py",
    143,
    "Find the return statement that passes the module's inplace setting.",
  ],
  [
    "nn/functional.py",
    1824,
    "Find the assignment for the out-of-place branch.",
  ],
  "The module passes its setting to a function, which chooses whether to modify the input.",
  "The module edits all inputs before the helper runs.",
  "The helper always updates the same input in place.",
);
task(
  4,
  "Follow a sequential execution chain",
  "A sequence can be stored as a container of callables. Passing each output to the next callable implements function composition. PyTorch's generic module machinery can take a fast path when there are no hooks to process.",
  "Each desk adds to a handoff and forwards the revised record to the next desk.",
  "Follow a value through Sequential, then locate the generic module dispatch used when hooks are absent.",
  [
    "nn/modules/container.py",
    259,
    "Where does the loop replace input with the result of the next module?",
  ],
  [
    "nn/modules/module.py",
    1799,
    "Which return statement invokes forward_call directly?",
  ],
  "Each module receives the previous module’s output.",
  "Every module receives an independent copy of the initial input.",
  "Sequential itself computes all layers without calling them.",
);
task(
  5,
  "Cross the Python and C++ boundary",
  "Library layers are interfaces. Linear computes a matrix product plus an optional bias. A Python class can call a bound operator whose C++ entry point dispatches to another implementation. A header reveals the argument order. Kernel speed still requires measurement.",
  "A central dispatcher can forward three pieces of information to a local team, even if the receiver’s internal procedure is unknown.",
  "Trace the ordinary linear layer into the generated operation header. Find both places that forward the same three arguments.",
  [
    "nn/modules/linear.py",
    134,
    "Look for the delegation of input, weight and bias.",
  ],
  [
    "include/ATen/ops/linear.h",
    28,
    "Find the dispatch for the plain operation, excluding the out variant.",
  ],
  "The ordinary dispatch forwards input, weight and bias in order.",
  "The header allocates a specific GPU before dispatch.",
  "The Python wrapper computes bias separately on every call.",
);
task(
  7,
  "Diagnose a slow batched data reader",
  "Fetching rows one at a time can cost more than the computation that follows. For map-style datasets with automatic batching, a bulk method can fetch several rows in one call. Confirm the precise branch before adding a cache.",
  "A single request for the full shift board avoids making a separate call for every room.",
  "Find the single-process data loader’s fetch call and the bulk dispatch in the map-style fetcher. Look for dataloader.py and _utils/fetch.py.",
  [
    "utils/data/dataloader.py",
    784,
    "Which line delegates to the dataset fetcher?",
  ],
  [
    "utils/data/_utils/fetch.py",
    52,
    "Where is the plural __getitems__ actually called on a batch?",
  ],
  "A map-style dataset can implement a plural fetch method for automatic batching.",
  "Every dataset is forced to fetch one row per call.",
  "Every iteration writes rows back into the dataset.",
);
task(
  10,
  "Review an evaluation-mode regression",
  "An object's state can change how the same call behaves. A module switches training mode with a boolean and passes it into the dropout function. Evaluation mode and gradient recording are independent decisions.",
  "A monitor in demonstration mode may use the same controls, while the source of its readings changes.",
  "Trace the state change made by eval() and the use of that flag in the dropout wrapper.",
  [
    "nn/modules/module.py",
    2937,
    "In eval, find the return statement that disables training mode.",
  ],
  [
    "nn/modules/dropout.py",
    73,
    "Find the standard dropout call that forwards self.training.",
  ],
  "The mode flag reaches dropout. Gradient tracking needs its own decision.",
  "eval removes all dropout modules from the model.",
  "Disabling gradient recording automatically switches every module to evaluation.",
);
task(
  14,
  "Inspect averaging across distributed workers",
  "An all-reduce combines the corresponding values from multiple workers. Dividing each worker’s contribution by the world size before summation yields an equal-worker average. Unequal sample counts may call for weighting. Compare the default communication helper with delayed reduction.",
  "Two shift averages should be pooled using their respective counts when one shift saw more arrivals.",
  "Find where the default communication hook divides by group size, and the corresponding division of a delayed gradient buffer in the distributed wrapper.",
  [
    "distributed/algorithms/ddp_comm_hooks/default_hooks.py",
    26,
    "Find the division on tensor in _allreduce_fut.",
  ],
  [
    "nn/parallel/distributed.py",
    1217,
    "Find the delayed gradient buffer division before all_reduce.",
  ],
  "The code divides by worker count, which alone does not correct unequal local batch sizes.",
  "Both sites weight gradients by examples per worker automatically.",
  "The reduction selects only the largest gradient.",
);
task(
  17,
  "Distinguish a missing gradient from zero",
  "Gradient clearing can leave a parameter's gradient absent. A numerical zero still participates in the optimizer's selection step. This matters when an optimizer carries momentum or weight decay between batches.",
  "A recorded zero and a measurement that never arrived need separate paths through a report.",
  "Compare zero_grad in the base optimizer with parameter selection in SGD.",
  [
    "optim/optimizer.py",
    1147,
    "Find the assignment used when set_to_none is enabled.",
  ],
  [
    "optim/sgd.py",
    91,
    "Find where SGD selects parameters whose gradient exists.",
  ],
  "A missing gradient can skip that parameter entirely.",
  "The optimizer creates a zero update for every missing gradient.",
  "Gradients are copied to another parameter when a value is absent.",
);
task(
  18,
  "Check normalization across model boundaries",
  "Batch normalization can use batch statistics or stored estimates. The module computes which behavior applies and forwards statistics to a functional layer. Merely reading the name of a layer cannot establish which statistics were used in a given call.",
  "A weekly average on a dashboard can come from the current shift or a previously calculated baseline.",
  "Trace the ordinary BatchNorm wrapper to the underlying torch.batch_norm call. Distinguish it from synchronized batch normalization.",
  [
    "nn/modules/batchnorm.py",
    210,
    "Find the first call to F.batch_norm inside the ordinary _BatchNorm forward method.",
  ],
  [
    "nn/functional.py",
    2951,
    "Find the functional layer's delegation to the torch operation.",
  ],
  "The wrapper makes a mode-dependent choice before forwarding the operands.",
  "The functional API always imports statistics from a file.",
  "The wrapper always normalizes over every distributed worker.",
);
task(
  19,
  "Investigate stochastic attention at inference",
  "Multi-head attention has several execution paths. In the functional fallback, dropout probability must be set to zero when training is off. Trace the branch you are actually reviewing before making any inference about other kernels.",
  "A transport request can use an express route or a general queue. Evidence from one route does not establish what happened on the other.",
  "Find the first functional fallback call in MultiheadAttention and the line disabling dropout for evaluation in multi_head_attention_forward.",
  [
    "nn/modules/activation.py",
    1472,
    "Find the first call to F.multi_head_attention_forward.",
  ],
  [
    "nn/functional.py",
    7175,
    "Find the assignment to dropout_p under the evaluation guard.",
  ],
  "The functional fallback clears the probability before computing evaluation attention.",
  "Every inference call still drops a fixed share of tokens.",
  "The dropout probability is overwritten with the number of attention heads.",
);
task(
  22,
  "Audit a reproducibility claim",
  "Seed control is necessary for many experiments, yet a seed alone cannot guarantee reproducibility across versions and devices. A general seed call can delegate to individual backends. Examine the loop that actually touches each device generator.",
  "Setting one clock at the desk only synchronizes the monitors reached by its update signal.",
  "Follow the primary manual_seed call into CUDA’s all-device seeding callback. Find the actual seed assignment inside the device loop.",
  [
    "random.py",
    72,
    "Locate the call to seed all CUDA devices inside manual_seed.",
  ],
  [
    "cuda/random.py",
    126,
    "Locate the generator manual_seed call in the all-devices loop.",
  ],
  "The code visits device generators. Other sources of nondeterminism can remain.",
  "The function forces all GPU kernels to be deterministic.",
  "A single seed fixes library versions and the evaluation dataset.",
);
export const traces = t;
