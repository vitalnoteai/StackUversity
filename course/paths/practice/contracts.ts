// Rows follow the stable item numbers on each board. Each line specifies the
// closely related hands-on modules, a domain contract and its executable rule.
// Title-case inputs are binary. Lower-case inputs are quantities.
export const contracts: Record<string, string> = {
  t01: `
S Reveal a masked double extension only if extensions are hidden, a second suffix exists and the final type differs from the claimed type|Hidden && Double && !Matches
S Finder copy. Calculate free blocks left after the folder and its metadata are copied|free-data-metadata
S Grant read permission from the owner bit for owners and the other bit for everyone else|choose(Owner,UserRead,OtherRead)
P Offer the candidate package only when newer than installed and not held|candidate>installed && !Held
S Resolve a mounted drive only when the distribution is running, automount is enabled and the drive exists|Running && Automount && Present
S Return the directory depth after moving up, clamping at root, then entering children|max(0,depth-up)+down
S A pipefail pipeline returns the last nonzero status of two commands or zero|choose(last==0,first,last)
S Count objects remaining after filtering stopped and separately suspended services from a disjoint list, flooring at zero|max(0,services-stopped-suspended)
S Expand the glob when matches exist or the null-glob option allows an empty expansion|matches>0 || NullGlob
A Accept an already provisioned connection only with a known host, matching identity and authorized account|Known && IdentityMatches && Authorized
H Count bytes missing after a partial response with a known length, never below zero|max(0,contentLength-received)
d Select an object when the field exists and is not null, including a zero value|Present && !Null
P Rebuild a formula bottle locally when no compatible bottle exists and a source build is allowed|!Compatible && SourceAllowed
P Select a unique package only on an exact ID match from the expected source|matches==1 && Exact && SourceMatches
P Count downloads after subtracting usable cached archives from dependencies and direct requests, never below zero|max(0,direct+dependencies-cached)
R Fit the guest in host memory after reserving space for the host and hypervisor|guest+host+overhead<=memory
R Snapshot capacity. Sum allocated blocks, changed blocks and reserved slack|allocated+delta+slack`,
  t02: `
L Count UTF-8 bytes in a label of ASCII characters and two-byte accents|ascii+2*accents
L Indent a new block four spaces per enclosing level plus one additional level|4*(levels+1)
L Check balance at the end of a parenthesized group after all prefixes have been validated|opens==closes
L Compute the last valid index in a nonempty zero-based list|length-1
L Close all remaining nested scopes after a valid prefix|opened-closed
L End a string only on the matching quote preceded by an even number of backslashes|Matches && slashes%2==0
L Start a Python suite after a complete block header and a colon|Header && Colon
L Count missing statement terminators where each statement requires one, excluding empty statements|max(0,statements-terminated)
L Resolve an attribute on a non-null object with that member|ObjectExists && HasMember
L Count elements of a flat, nonempty list from its commas, discounting a trailing comma|commas+1-Trailing
L Evaluate addition after multiplying the last two operands|left+middle*right
L Allow a syntactically valid identifier unless it is a reserved word|Valid && !Reserved
L Trace the final value after assignment, addition and a doubling update|2*(initial+increment)
L Determine whether a non-null numeric argument passes a numeric type guard|IsNumber && !Null
L Evaluate a parenthesized sum before multiplying by the factor|(first+second)*factor
L Apply assignment, triple the value and subtract the final adjustment|3*assigned-adjustment
T Return the smaller argument plus a fixed call overhead|min(left,right)+overhead
V Count completed loop iterations before the break limit or exhaustion, whichever comes first|min(items,limit)
V Compute bytes used by fixed-size entries and their shared header|entries*width+header
D Continue only when no syntax error is present and the exception was absent or handled|!SyntaxError && (!Raised || Caught)
V Count executed operations when the loop body runs once per item and setup runs once|setup+body*items
L Trace a two-branch plan returning the larger input on success and zero on failure|choose(Success,max(a,b),0)`,
  t03: `
D Bind a breakpoint only when the loaded file and line match the source map and the module has loaded|Mapped && Loaded && requested==actual
D Enable source stepping with matching symbols and a debug build|Symbols && Debug && build==binary
DP Resolve an import in the selected interpreter with an installed distribution and a visible source root|InterpreterMatches && Installed && SourceVisible
D Accept a run configuration when the module SDK matches the requested major and the class has an entry point|sdk==required && HasMain
DW Stop in original TypeScript when the browser target and source map match the current build|Attached && MapCurrent && TargetMatches
D Select an executable target only after successful configuration and build in the same profile|Configured && Built && profile==target
D Attach the debugger to a running process with current symbols for the selected framework|Running && framework==target && SymbolsCurrent
D Launch the selected variant if the emulator is online and its API level meets the minimum|Online && VariantMatches && api>=minimum
D Permit a simulator run when the scheme builds and the destination runtime meets its target|Builds && Simulator && runtime>=target
D A notebook result is stale if either dependency ran later than the result cell|max(firstRun,secondRun)>resultRun
D Count lost runtime files after disconnect, excluding mounted and already exported disjoint copies|max(0,files-mounted-exported)
S Write the buffer if modified and writable and the target has not changed on disk|Modified && Writable && !ExternalChange
Z Accept a proposed edit only when the buffer revision matches the proposal and selection is in scope|revision==base && Selected
D Activate a launch configuration when its project is open, compiled and supplies a main class|Open && Compiled && Entry
V Fit sketch storage with code, constants and bootloader below or at flash capacity|code+constants+boot<=flash
P Upload only when the active environment selects the connected board and build succeeded|envBoard==device && Built && PortReady`,
  t04: `
XT Reproduce integer floor division of a signed difference by a positive stride|floor((a-b)/stride)
X Apply a nullish fallback and then add the increment, preserving zero|choose(Null,fallback,value)+increment
XY Narrow an optional array before indexing by a nonnegative offset|Defined && Array && index<length
W Associate a label only with a unique input whose ID matches the for attribute|matches==1 && Input && ForMatches
C Compute border-box content width with padding and border on both sides, clamped at zero|max(0,width-2*(padding+border))
Jd Count non-null values after filtering rows with a missing key, assuming disjoint exclusions|max(0,rows-nullValues-missingKeys)
X Determine the length of a valid half-open substring|endIndex-beginIndex
X Reserve enough bytes for the array plus a terminating zero|elements*size+1
X Predict whether adding elements will exceed reserved vector capacity|used+added>capacity
X Return a nullable count or a fallback, then cap the result at the limit|min(limit,choose(HasValue,count,fallback))
X Permit a mutable borrow only when no shared or mutable borrow is active|readers==0 && !Writer
X Append without growing when the resulting slice length fits the backing array|length+added<=capacity
X Unwrap an optional only when the value is present and the guard condition succeeds|Present && Guard
X Use the Elvis default for a missing value before doubling|2*choose(Missing,defaultValue,input)
X Complete a future successfully only after resolution without cancellation or exception|Resolved && !Cancelled && !Error
X Read an existing non-null array key or use the default|choose(Exists && !Null,stored,fallback)
X Map each integer to its square then subtract the original|x*x-x
a Return the one-based index of the last item in a repeated vector|length*repeats
X Calculate the number of elements in a matrix product result|leftRows*rightColumns
a Convert a one-based row and column to a one-based linear index in column-major order|row+(column-1)*rows
X Match a nonempty list whose head exceeds the threshold|Nonempty && head>threshold
X Evaluate a function on a pair, double the first and add the second|2*first+second
X Match an incoming tuple only when the tag and arity both match the pattern|TagMatches && arity==expected
X Deliver a reply only to its waiting process with a matching reference|Waiting && request==reply
X Compute the last inclusive loop value reached with unit steps and a bound no lower than the start|min(start+steps,bound)
X Fit a checked addition under an unsigned maximum|left+right<=maximum
V Compute a register after a shift left by two followed by an addition|4*reg+offset
V Calculate bytes in allocated linear memory after successful growth in 64 KiB pages|65536*(initialPages+growth)
h Satisfy a two-goal conjunction through the same intermediate binding|Left && Right && leftBinding==rightBinding
V Evaluate a nested prefix multiplication of a sum and a scale factor|(argA+argB)*scale
J Reject a transfer if funds are insufficient or the caller is unauthorized|amount>balance || !Authorized
V Select the multiplexer output on a high select signal, otherwise the low input|choose(Select,high,low)
V Sample the incoming value on a rising edge, otherwise retain the previous signal|choose(Rising,incoming,previous)`,
  t05: `
G Count tracked changes excluded from a commit when staged files form a subset|changed-staged
m Merge a pull request only after sufficient approvals, successful checks and resolution of all threads|approvals>=needed && Checks && unresolved==0
G Filter pull requests for an open, non-draft item assigned to the current reviewer|Open && !Draft && Assigned
G Preserve unchecked files by subtracting selected files from modified files|modified-selected
U Allow a merge request with a passing pipeline from its latest commit|Passed && tested==head
m Detect a reversed review comparing the intended head to the base in the wrong direction|source==base && destination==head
G Fast-forward only to a descendant when the working tree is clean|Ancestor && Clean && ahead>0
G Count bytes on disk from full assets and separate pointer files|assets*size+pointers*pointerSize
G Reproduce a dataset only when the pointer matches the cached object and metadata is tracked|Tracked && pointer==object && Cached
G Flag a breaking change from either the bang marker or the breaking-change footer|Bang || BreakingFooter
U Bump a stable major version only on an incompatible release|major+Breaking
c Count release notes remaining after consumed changesets are removed|max(0,pending+added-consumed)
g Count open unassigned issues after disjoint closed and assigned groups|max(0,total-closed-assigned)
P Resume a workspace with the correct branch and a completed post-create setup|Restored && ref==expected && Setup
P Rebuild a development container if its image changed or its feature list changed|image!=priorImage || FeaturesChanged`,
  t06: `
P Accept an installed dependency at or above the inclusive floor and below the exclusive ceiling|installed>=minimum && installed<ceiling
P Isolate packages when the active prefix differs from base and system packages are disabled|prefix!=base && !SystemPackages
P Refuse frozen synchronization when the lock is missing or disagrees with the project revision|!Locked || lock!=project
P Count installed packages with optional development group selected, assuming disjoint groups|core+Development*extras
P Select a build that matches platform, channel and interpreter|Platform && Channel && python==required
P Permit a clean install only with a lock matching the manifest and compatible options|LockPresent && manifest==locked && FlagsMatch
P Estimate saved storage from one shared copy instead of a separate copy per workspace|max(0,workspaces-1)*size
P Resolve a dependency only if it is declared and its locator is in the install map|Declared && Located
P Run a lifecycle script only for a trusted dependency with an enabled script|Trusted && HasScript && !Disabled
P Count earlier lifecycle phases executed before the requested one using a one-based phase number|phase-1
P Reuse cached task output when source and configuration both match and outputs exist|source==saved && ConfigMatches && Outputs
P Include a feature dependency when explicitly enabled or enabled by an active default|Explicit || (Defaults && Included)
P Restore a package when its target framework matches and the version respects the minimum|Compatible && resolved>=minimum
P Load a class only with a registered namespace and a present, case-matching file|Mapped && FileExists && CaseMatch
P Rebuild a missing target or one older than either prerequisite|!Exists || max(header,source)>target
P Regenerate build files when toolchain or configured source directory changes|ToolchainChanged || source!=cachedSource
P Mark a build edge dirty when the command changed or an input is newer than output|Changed || inputTime>outputTime
P Count cache misses across disjoint local, remote and uncached actions|max(0,actions-localHits-remoteHits)
P Expose a public build variable only when its prefix and selected mode match|Prefix && active==mode && Public
P Sum emitted chunk sizes after removing duplicated vendor bytes|entry+lazy+vendor-duplicate
P Invalidate downstream tasks when dependency outputs or environment inputs change|DependencyChanged || env!=priorEnv
P Count affected projects by combining direct and transitive sets and removing overlap|direct+transitive-common
P Reuse a derivation only when inputs, builder and target system are unchanged|Inputs && Builder && system==target`,
  t07: `
Nd Sum two paid orders and exclude a retry of the first even if its value changed|firstPaid+choose(Retry,0,nextPaid)
N Fit question and document in context after reserving the output allowance|question+document+reserve<=window
N Accept a multimodal observation only with the corresponding image and a legible region|image==reference && Legible && Attached
Q Flag a current-events claim when its source time predates the cutoff or has no supporting passage|published<cutoff || !Supports
N Allow a work answer only from a document accessible to the user in the active tenant|Readable && tenant==workspace && Grounded
Q Count distinct corroborations after removing mirrors and reports without citations from disjoint groups|max(0,hits-mirrors-unsupported)
NQ Return an answer only when a selected notebook source contains the cited excerpt|Selected && HasExcerpt && notebook==active
a Compute the discrepancy between a proposed arithmetic answer and the verified product|abs(proposal-a*b)
N Extract an attachment only with a supported format and size at or below the limit|Supported && size<=limit && Present
p Keep an image edit when the requested object changed and the protected subject and framing were preserved|Changed && Preserved && Framing
k Calculate remaining prompt capacity after system text, conversation and reserved generation|max(0,window-system-history-output)
N Match an answer to the chosen model only when revision and chat context were recorded|revision==chosen && Logged
E Calculate response points consumed by separate bot calls|fastCalls*fastCost+deepCalls*deepCost
I Route to the fallback when the primary is unavailable and the fallback supports the required response format|!Available && FallbackReady && Schema
E Compute blind wins counting a tie as half a win|wins+ties/2`,
  t08: `
ZG Accept a delegated change only when all files are in scope, the failing test was reproduced and the patch passes|Scope && Reproduced && Passes
ZA Permit an edit in the requested working directory only after approval and inspection|directory==root && Approved && Read
T Count accepted completion lines remaining after edited lines and reverted lines in disjoint sets|max(0,suggested-edited-reverted)
D Apply a proposed diff when it targets the active file at its current buffer revision|file==active && base==buffer
m Preserve a user edit by requiring a merge if both agent and user changed the same region|AgentEdit && UserEdit && Overlap
U Accept a delegated report only when its commit matches the tested revision and reproduction is attached|commit==tested && Reproduced
A Allow a browser action only on the selected origin with an approved, reversible scope|origin==allowed && Approved && Reversible
S Reject a command outside the requested workspace or beyond the remaining execution budget|cwd!=workspace || duration>budget
g Count unimplemented requirements after mapping distinct covered requirements|max(0,required-covered)
G Detect unintended staged edits by subtracting allowed staged paths from all staged paths|staged-allowed
A Request approval when an action modifies files or leaves the approved workspace|Edits || !InWorkspace
G Reconcile a historical migration only when the exported configuration is readable and unsupported tools have been removed|Readable && unsupported==0
N Include workspace snippets only from indexed files in scope at the current revision|Indexed && Allowed && revision==head
R End the sandbox when tests finish or the resource budget is exhausted|Finished || used>=budget
D Associate an IDE explanation with the correct project symbol and active overload|symbol==target && OverloadMatches
U Accept a task after all required checks passed on an unmodified tested commit|checks==required && Clean && tested==head
Y Reject a completion using a deprecated call or a symbol unavailable to this project|Deprecated || !Available
g Limit search to references in the requested repository and revision, excluding declarations|repo==selected && Revision && !Declaration
m Reopen a review thread when a new commit touched the flagged line and the check still fails|Touched && !Fixed && head!=reviewed
T Count mutants detected by generated tests after removing surviving and unexecuted mutants|max(0,mutants-survived-unrun)
T Accept a repair when previously failing tests now pass and formerly passing tests remain green|fixed==failures && regressions==0
S Resume a terminal session only when the restored directory and repository match the request|path==expected && Repository && Restored`,
  t09: `
Bj Permit an editor write only in the current project when the server policy allows it, independent of preview visibility|Editor && project==active && ServerAllows
B Start the preview after dependencies resolve and the server listens on the forwarded port|Installed && Running && port==forwarded
j Publish a checkpoint only when the preview revision matches the saved deployment and tests succeeded|checkpoint==preview && Tests
C Fit a responsive component inside its container after accounting for two gutters|card+2*gutter<=container
C Keep an instance in sync when linked, not overridden and its main component has changed|Linked && !Override && Changed
C Calculate horizontal space remaining after equal cards and the gaps between them|frame-count*width-max(0,count-1)*gap
B Allow a local preview write only in the emulator with rules enabled and an authenticated fixture|Emulator && Rules && SignedIn
C Select the compact layout when viewport width falls below the breakpoint or the device forces compact mode|viewport<breakpoint || Compact
C Determine the effective width of a class overridden at a smaller breakpoint|choose(viewport<cutoff,small,base)
B Display a private record only when the current user owns it and the privacy rule grants read access|owner==user && CanRead
W Preserve page state across navigation only if the value was persisted and the restoration key matches|Saved && key==restored
B Enable an update query only for a selected row, authorized editor and valid form|Selected && Editor && Valid
d Count visible records on a page from total, offset and page limit|max(0,min(limit,total-offset))
F Deliver an enabled item once only when its text key has not already reached the sink|Enabled && !Seen && KeyPresent
F Count bundles produced by two disjoint routes after filters|routeA*copiesA+routeB*copiesB
F Run the action for a new trigger with all required fields and a matching filter|NewEvent && Complete && Matches
F Escalate a pending approval once the elapsed time reaches the timeout|Pending && elapsed>=timeout
F Retry a failed selector only while attempts remain and the window is still active|!Found && attempts<limit && Active
N Block a grounded answer when no passage cleared the score threshold or no source is attached|best<threshold || !Source
I Forward a retrieval result to the model only if the input port type matches and credentials are unnecessary|port==input && Local && Connected
g Count downstream tasks unblocked after the final unsatisfied input is bound|choose(missing==1,dependents,0)
F Suppress duplicate events across retries when the stored event ID and producer both match|event==stored && ProducerMatches`,
  t10: `
W Ignore an obsolete effect completion after unmount or a newer request|!Mounted || sequence!=latest
W Invalidate a cached page only on a matching tag and a newer content version|Tag && source>cached
W Recompute a derived total from quantity and price less a single discount|quantity*price-discount
W Avoid refetching server data during hydration when the payload key is present and unchanged|Hydrating && Present && key==requested
W Run a guarded child route only after both authorization and parent activation|Authorized && ParentActive && ChildMatches
W Compute an extended price from reactive unit price, units and shipping|unitPrice*units+shipping
W Return a form action success when the method is POST, validation passed and the write succeeded|Post && Valid && Written
W Hydrate an island with a visibility directive only after the viewport intersects it and JS loads|Visible && Loaded && Interactive
C Select the wider utility at or above the medium breakpoint|choose(width>=medium,wide,narrow)
C Determine unused columns after two spans and an offset on a 12-column row|12-left-right-offset
C Apply the spacing scale to an integer multiplier and add the border twice|unit*spacing+2*border
C Retain a locally customized component when a replacement would overwrite an unmerged edit|LocalEdit && Replacing && !Merged
W Restore focus after dismissal if the trigger is still mounted and focusable|Closed && Mounted && Focusable
C Count visual combinations of variants, states and viewports|variants*states*viewports
W Reduce a pending request count on settlement without falling below zero|max(0,pending+started-finished)
W Notify a selector subscriber only when its selected value changed|selected!=previous
W Refetch a stale query on focus only if enabled and the age reached stale time|Enabled && Focused && age>=staleTime
W Submit validated fields only once while a request is pending|Valid && !Pending && Submitted
f Permit a numeric field only in the inclusive range with both type and presence checks|Present && Numeric && value>=minimum && value<=maximum
a Map a value on a zero-based linear domain to a pixel range|value*pixels/domain
v Translate a local vertex by its parent offset after scaling|local*scale+parent
v Count complete triangles in an unindexed triangle list|floor(vertices/3)
w Compute workgroups required to cover every invocation, rounding up|ceil(invocations/groupSize)
u Interpolate position linearly from start to end at elapsed over duration|start+(end-start)*elapsed/duration
u Compute end time including the initial delay and all repeats with a gap between cycles|delay+duration*(repeats+1)+gap*repeats`,
  t11: `
H Calculate queued callbacks after a bounded event loop turn|max(0,pending+arrivals-capacity)
H Reach the handler when middleware called next without sending a response or raising an error|Next && !Sent && !Error
H Permit a request after the authentication guard and required role check|Authenticated && RequiredRole && Guard
Hf Allow a typed request only when parsing succeeds and the quantity is strictly positive|Parsed && Numeric && units>0
J Avoid extra relation queries by returning one joined query when eager loading is enabled, otherwise one plus parent count|choose(Joined,1,1+parents)
H Match a numeric route only when the converter and request method agree|Digits && Method && Prefix
H Allow a controller to run after binding, validation and authorization|Bound && Validated && Granted
H Choose the matched endpoint only if its required policy succeeds and routing ran first|Routed && Found && Policy
H Reject invalid form data or a write denied by its resource policy|!Validated || !Allowed
J Drop unpermitted attributes and count remaining keys|submitted-rejected
H Abort dispatch when binding failed or earlier middleware already aborted|!Bound || Aborted
H Run a handler only after state was supplied and the request body was decoded once|StateReady && Decoded && reads==1
H Return a conditional hit when the representation exists and the validator matches|Exists && etag==clientTag
H Count resolver executions for a root list and one nested field per object|1+objects*fields
H Compute remaining deadline after transit and queue delay, floored at zero|max(0,deadline-network-queue)
F Send only on an open socket when the next message fits the buffer limit|Open && buffered+message<=limit
F Resume a stream after the last event ID, excluding the already acknowledged event|eventId>lastId
f Resolve an operation by matching path, method and declared response status|Path && Method && status==declared
H Allow a documented trial only with a valid request and the intended local server selected|Valid && Local && server==selected
H Verify that a response matches the expected status and has a nonempty ID|status==expected && HasId && !Empty
H Resolve a collection variable using the active environment when defined, otherwise its default|choose(Defined,environment,collection)
H Reject an unresolved template or an endpoint outside the active workspace|!Resolved || endpoint!=workspace
f Fail compatibility when reusing a retired field number or changing its wire representation|Retired || oldWire!=newWire
f Accept a required integer property only when present and at least the declared minimum|Present && Integer && value>=minimum
H Compute the forwarded path length after replacing a matched prefix with the upstream prefix|path-matched+upstream`,
  t12: `
J Commit an optimistic update only with the current version inside a valid transaction|stored==expected && Active && !Aborted
J Count affected rows in a changed-only update excluding already identical matches|matched-unchanged
J Calculate visible balance after a debit and optional rollback|initial-choose(RolledBack,0,debit)
J Check a row version update when exactly one row matched and the version agrees|matches==1 && current==original
J Return records after a savepoint rollback, preserving earlier changes|before+committed
d Match documents where a field exists and the quantity meets the lower bound|Exists && quantity>=threshold
F Serve a cached value only when present and the elapsed age is below its TTL|Present && age<ttl
w Compute the minimum majority acknowledgments for a replication factor|floor(replicas/2)+1
J Apply a conditional insert only when the partition key is absent and the item is valid|!Exists && Valid
g Count paths formed by joining independent incoming and outgoing edges at one node|incoming*outgoing
N Keep documents meeting a relevance floor and an exact tenant filter|score>=minimum && tenant==selected
N Calculate remaining hits after skipping an offset and returning one bounded page|max(0,hits-offset-pageSize)
d Compute read amplification as scanned rows per returned row|scanned/returned
d Count batches needed to stream rows into fixed-size vectors|ceil(rows/vectorSize)
M Find the zero-aligned start of a fixed-width time bucket|floor(timestamp/width)*width
M Count distinct series from the cross product of host and region tags|hosts*regions
A Permit an owner update only for a signed-in subject matching both old and new owners|SignedIn && subject==oldOwner && subject==newOwner
A Allow a document write only on the authenticated path and when required fields are present|Authenticated && uid==pathOwner && Complete
J Isolate branch writes unless the connection accidentally targets the parent|branch!=parent && endpoint==branch
J Roll back a nested create when either parent or child validation fails|!ParentValid || !ChildValid
J Count joined rows in a left join over equal child counts, retaining unmatched parents|parents*max(1,children)
J Save pending changes only after a successful flush and explicit commit|Flushed && Committed && !RolledBack
U Detect a missing migration when the active revision differs from the single expected head|active!=head
U Reject a changed applied migration when the version matches and its recorded checksum differs|version==applied && checksum!=recorded
J Count rows remaining unsaved when auto-commit is disabled and no commit occurred|choose(AutoCommit || Committed,0,edited)
J Warn when the connected database or schema differs from the intended target|database!=target || !SchemaMatches`,
  t13: `
W Derive the visible count from model items and an optional filter hiding completed items|items-Filter*completed
W Update a reusable cell only when its current ID matches the loaded result and it remains visible|Visible && cell==response
W Restore state after recreation only with a saveable value and a matching key|Recreated && Saveable && key==prior
W Count rendered rows including the overscan on both sides, limited by dataset size|min(total,visible+2*overscan)
U Use an update only when runtime version and channel match the installed build|runtime==installed && Channel
W Retain widget state when type and key match in the same location|SamePosition && SameType && key==oldKey
P Build shared code when all target-specific declarations have an implementation|implemented==required && CommonValid
A Expose a desktop action only through an isolated bridge with a validated message|Isolated && Allowed && Valid
A Run a local command only when both capability and window scope allow it|Granted && window==allowed
W Resume a view with restored data only after its page and binding context exist|PageReady && Context && Restored
F Count signal deliveries for distinct connected slots and emitted events|slots*emissions
W Invoke a device plugin when installed, available and permitted|Installed && Available && Permission
F Use an offline response only for a matching cached GET in the active cache version|Offline && Get && Cached && version==active
y Integrate constant velocity over fixed physics steps|start+speed*ticks*step
v Convert meters to centimeters and add a world-space offset in centimeters|meters*100+offset
v Compute a child position after parent translation and local movement|parent+child+velocity*elapsed
v Compute triangle count when triangulating a simple polygon of at least three sides|sides-2
v Render a pose only when orientation and position are valid for the predicted display time|Orientation && Position && time==predicted
F Accept a fresh message from a matching topic within its age limit|Topic && age<=deadline && Compatible
S Compute available digital inputs after excluding separately reserved and output pins|max(0,pins-reserved-outputs)
V Convert a raw reading to volts given the reference voltage and maximum code|raw*reference/maxCode`,
  t14: `
C Change the instance fill only when linked and not overridden|choose(Linked && !Override,master,local)
g Count votes left after removing duplicates and withdrawn ballots from disjoint sets|votes-duplicate-withdrawn
g Calculate the number of cards distributed evenly across groups, rounding up for the largest group|ceil(cards/groups)
g Count directed connectors for all distinct ordered pairs of nodes|nodes*(nodes-1)
g Show a connector only when its own layer and both endpoint layers are visible|Line && Source && Destination
g Reject a diagram with an unknown source or target ID|!FromKnown || !ToKnown
g Count message arrows for request and response pairs plus one-way notices|2*requests+notices
g Include a relationship in a filtered view only when both elements are in scope|SourceIncluded && DestinationIncluded
h Validate association count against inclusive multiplicity bounds|links>=lower && links<=upper
F Release a parallel join when every incoming branch has supplied a token|arrived==incoming && incoming>0
q Limit work pulled into a sprint by free capacity and backlog size|min(backlog,max(0,capacity-active))
q Compute cycle spillover from planned and added points less completed work, floored at zero|max(0,planned+added-completed)
c Publish a revision only if it is current, has passed review and does not conflict with an edit|base==current && Approved && !Conflict
d Filter a database view to incomplete tasks due by the cutoff|!Done && due<=cutoff
c Detect a broken versioned link when the target is absent or belongs to another documentation version|!Exists || version!=target
c Fail a strict documentation build when any warnings or errors remain|warnings+errors>0
q Compute project slack between due day and the earliest finish from a start plus duration|due-start-duration
c Mark an old decision superseded only when an accepted replacement links back to it|Accepted && replaces==decision
h Allow a state transition only inside its owning aggregate and with its invariant intact|owner==aggregate && Invariant
g Count unmatched domain events after linking distinct events to causes|max(0,events-linked)`,
  t15: `
T Count parameterized tests from independent fixtures and data rows|fixtures*cases
T Verify teardown ran once for each successful setup even when assertions failed|setups==teardowns && leaks==0
T Flag a smaller failing input as a valid shrink only if the same property still fails|size<original && SameProperty && Fails
T Count mock calls in the current test after subtracting those recorded before setup|after-before
T Run only matching changed tests excluding skipped cases|max(0,matched-skipped)
o Match a visible enabled button by role and accessible name|Button && Name && Visible && !Disabled
o Wait for one actionable locator that is visible, stable and enabled|matches==1 && Visible && Stable && Enabled
o Stop retrying when the assertion passes or the retry deadline expires|Passed || elapsed>=timeout
o Refetch an element after navigation or when its reference becomes stale|Stale || current!=document
o Interact with a native element only in the expected context and foreground app|Native && app==foreground && Visible
T Count test invocations across repeated parameterized inputs|arguments*repetitions
T Determine whether an observed value is within the allowed absolute tolerance|abs(actual-expected)<=tolerance
T Count remaining assertions after a fatal assertion ends the case|max(0,planned-executed)
R Start integration tests only after the container is running and the readiness probe passes|Running && Healthy && PortMapped
f Verify the consumer interaction when method, path and response schema all match|Method && Path && Shape
M Calculate requests per second across equal-rate virtual users|users*iterations*requests/seconds
q Estimate active users after a fixed ramp, capped at the requested population|min(target,spawnRate*seconds)
M Count sampler calls across threads and loop iterations|threads*loops*samplers
D Isolate time waiting for a response after excluding DNS, connect and download intervals|max(0,total-dns-connect-download)
W Identify horizontal overflow after accounting for the visual viewport and both insets|content>viewport-left-right
D Stop on a conditional breakpoint when hit count reaches the threshold in the selected thread|hits>=threshold && thread==selected
D Match the inspected variable only inside its owning stack frame while paused|Paused && frame==owner && InScope
M Compute unfreed heap bytes after successful releases|allocated-released
M Flag a regression if a resolved issue reappears on a later release|Resolved && release>fixed && SameGroup
Y Block a quality gate when new issues exceed the budget or coverage falls short|issues>budget || coverage<required
Y Fail lint if errors remain or warnings exceed the configured maximum|errors>0 || warnings>maximum
G Count files changed by formatting after excluding ignored and already formatted disjoint groups|max(0,files-ignored-conforming)
Y Estimate remaining diagnostics after only safe fixes are applied|max(0,diagnostics-safeFixes)
Y Accept a nullable argument only after a guard removed its null possibility|Number && (!Optional || Guarded)
Y Keep a narrowed attribute type only if no intervening assignment invalidated the guard|Guarded && !Reassigned && SameObject
T Measure branch coverage as percentage of possible exits exercised|100*covered/possible
T Compute mutation score percentage among killed and surviving mutants with a nonempty total|100*killed/(killed+survived)`,
  t16: `
A Accept a protected operation only with authenticated identity, permission and matching resource ownership|Authenticated && Allowed && owner==actor
A Deny access when the server policy is missing or tenant ownership does not match|!Policy || tenant!=resource
K Require release evidence from both review and a verified build for the same artifact|Reviewed && Verified && artifact==built
E Escalate an AI decision if impact exceeds its limit or uncertainty exceeds tolerance|impact>limit || uncertainty>tolerance
A Authorize a synthetic request only with the required scope and an unexpired grant for this audience|Scope && age<lifetime && Audience
A Accept an identity statement only after issuer, audience and nonce checks plus established validation|Issuer && Audience && Nonce && Validated
A Select a callback only if it is registered under the active application|Registered && app==client && ExactMatch
A Restrict organization data to active members of the selected workspace|Member && Active && org==selected
A Grant a realm-specific role only when the realm and client mappings both match|Realm && Client && Assigned
A Require an additional factor when a policy covers the sign-in and its condition is met|Applies && Condition && !Satisfied
1 Serve a synthetic leased value only with read permission and before the lease expires|CanRead && age<lease && !Revoked
1 Resolve the current version to the previous revision during rollback and the new revision otherwise|choose(Rollback,previous,latest)
K Open a dependency update only when a compatible newer version exists and the package is not ignored|available>installed && Compatible && !Ignored
P Combine updates only if the group matches and both version changes are in the configured range|Group && FirstAllowed && SecondAllowed
K Count unresolved findings from reviewed results after confirmed remediations and accepted exceptions|max(0,findings-fixed-exceptions)
K Report only in-scope matches outside explicitly excluded fixture directories|Matches && InScope && !Fixture
K Escalate a dependency finding when affected and severity reaches the policy floor|Affected && severity>=floorLevel
K Fail the image gate for unresolved policy findings at or above the threshold|Unresolved && level>=threshold && InImage
K Count synthetic markers needing review after approved test fixtures are excluded|max(0,markers-allowlisted)
K Accept a release only when the library verification, expected identity and artifact binding all succeed|Verified && Identity && digestId==expected
f Count components without a unique reference after indexing the inventory|max(0,components-identified)
A Allow a request only with an explicit grant and no matching deny rule|Grant && !Deny
g Count unresolved boundary crossings after unique documented controls are mapped|max(0,crossings-controlled)`,
  t17: `
2 Compute throttled Lambda calls when new simultaneous invokes and already running calls exceed reserved concurrency|max(0,active+invocations-reserved)
U Count function instances needed for simultaneous events at a per-instance concurrency limit|ceil(events/concurrency)
U Compute pending Cloud Run requests after all permitted instances reach concurrency|max(0,requests-instances*concurrency)
H Route a worker request when hostname and prefix match and no bypass rule applies|Host && Prefix && !Bypass
U Promote a preview only when its commit matches the approved deployment and checks passed|preview==approved && Passed
U Publish the selected deploy only if the build succeeded and its output directory exists|Build && Directory && Selected
U Serve a web service only after it binds to the assigned port and is healthy|bound==port && Healthy
U Compute remaining service memory after buffers and worker allocations|limit-buffers-workers*each
R Wake a stopped machine when requests arrive and automatic start is enabled|Stopped && queued>0 && AutoStart
R Provision enough droplets for demand allowing one extra unit of failover capacity|ceil(demand/capacity)+1
R Calculate incremental image bytes excluding layers already cached|max(0,base+app-cached)
R Start a dependent service only after its required health condition and network attachment are ready|DependencyHealthy && Network && Config
R Check a rootless volume mapping when the mapped identity owns the path and write access is allowed|mapped==owner && Writable
RU Compute the number of new pods allowed during rollout with surge while current pods remain|max(0,desired+surge-running)
U Select replica count from the override when provided, otherwise the chart default|choose(Override,requested,defaultCount)
f Apply a patch only when kind, name and namespace match the intended resource|Kind && Name && Namespace
R Calculate net managed resources after planned creates and destroys, leaving replacements neutral|tracked+creates-destroys
R Permit a saved plan only if the state serial still matches and the lock is held|serial==current && Locked
R Count total resources after expanding a component to equal child counts|parents*(children+1)
P Report the second configuration run idempotent if no hosts changed and none failed|changed==0 && failed==0
P Publish the image only when provisioning and smoke checks succeeded on the built revision|Provisioned && Tested && built==verified
R Fit requested node resources after cluster reservation and other workloads|requested+reserved+used<=capacity
R Count available worker slots across local test nodes without scheduling on control-plane nodes|workers*slots`,
  t18: `
U Count matrix jobs after excluding invalid combinations|max(0,systems*versions-excluded)
U Start a downstream job only when all declared dependencies succeeded and its rule matches|success==needs && Matched
U Estimate elapsed time for a serial setup followed by two parallel stages and cleanup|setup+max(first,second)+cleanup
U Restore a cache only on a key match with a compatible executor|key==stored && Compatible
U Flag out-of-sync resources when the live version differs from desired or a required resource is missing|live!=desired || Missing
U Reconcile a newer source only if the controller is active and the source is ready|revision>observed && !Suspended && Ready
g Release a workflow node when all predecessors have succeeded and its condition holds|done==parents && Condition
F Schedule another activity retry only after a retryable failure and below the attempt cap|Failed && Retryable && attempts<maximum
F Compute consumer lag from end offset and next committed offset, never negative|max(0,endOffset-committed)
F Redeliver an unacknowledged message after a channel closes|Closed && Delivered && !Acknowledged
F Count unconsumed sequence numbers after the last acknowledgment|max(0,latest-acknowledged)
F Calculate a retry delay by doubling the base once per retry and capping the result|min(cap,base*pow(2,retries))
g Run a task with the all-success trigger when all upstream tasks succeeded|successes==upstream && failures==0
q Compute free concurrency slots given active tasks and reserved slots|max(0,limit-active-reserved)
M Compute a per-second rate from two counter samples assuming at most one reset to zero at the interval start|choose(after<before,after,after-before)/seconds
M Flag an alert only when both consecutive samples exceed the threshold|min(previous,current)>threshold
M Compute parent exclusive duration for two non-overlapping child spans|duration-firstChild-secondChild
M Compute end-to-end duration across two parallel spans after a serial prefix|prefix+max(left,right)
M Count matching log entries after dropping duplicates and irrelevant disjoint lines|max(0,entries-duplicates-unrelated)
M Compute percentage of failed requests for an aggregate monitor|100*errors/requests
M Compute an Apdex score for a nonempty sample, counting tolerating requests as half credit|(satisfied+tolerating/2)/(satisfied+tolerating+frustrated)
M Escalate an unacknowledged open incident once the response window expires|Open && !Acknowledged && age>=deadline
U Enable a feature for eligible users whose stable bucket falls below the rollout cutoff|Eligible && bucket<cutoff && !KillSwitch
M Fail a latency gate when the observed percentile exceeds the objective or the error budget is exhausted|percentile>target || errors>budget`,
  t19: `
a Predict the number of elements in a broadcast result from a column vector and a row vector|rows*columns
d Compute the inner join output for a single shared key repeated on each side|leftCopies*rightCopies
d Determine how many input rows can be skipped by pushing a selective filter before a projection|rows-matching
a Approximate the definite integral over one interval by the trapezoidal rule|(leftHeight+rightHeight)*width/2
a Evaluate the derivative of a quadratic ax² + bx at x|2*a*x+b
M Determine the raster width in pixels from inches and resolution|inches*dpi
d Calculate a pooled category mean weighted by the two group sizes|(meanA*sizeA+meanB*sizeB)/(sizeA+sizeB)
M Count data marks in two independently visible series|First*pointsA+Second*pointsB
E Compute balanced accuracy from sensitivity and specificity expressed as percentages|(sensitivity+specificity)/2
O Calculate the next raw margin by adding a percentage-shrunk tree output|margin+rate*tree/100
O Respect both the leaf budget and a full binary tree depth bound|min(leaves,pow(2,depth))
O Calculate an ordered target mean from earlier labels only with one prior observation|(earlierSum+prior)/(earlierCount+1)
r Estimate a slope from two observations with a nonzero horizontal separation|(secondY-firstY)/deltaX
4 Calculate the mean of a beta posterior after observing successes and failures|(alpha+successes)/(alpha+beta+successes+failures)
4 Count retained draws across chains after discarding warmup per chain|chains*max(0,iterations-warmup)
a Reconstruct an additive model score from baseline plus two contributions and one opposing contribution|baseline+first+second-opposing
a Compute a local surrogate prediction with a fitted intercept and one feature|intercept+weight*feature
E Prune a minimizing trial after warmup if its intermediate loss exceeds the median|step>=warmup && loss>median
w Compute task waves across executors with equal cores per executor|ceil(partitions/(executors*cores))
g Select a changed model and its downstream dependencies, excluding duplicates|1+children+grandchildren-overlap
f Pass a completeness test only when invalid and null counts combined are within tolerance|invalid+nulls<=allowed
f Compute minimum validity bitmap bytes for a column using one bit per row|ceil(rows/8)
d Skip a row group when its maximum is below the lower query bound or minimum above the upper bound|groupMax<lower || groupMin>upper`,
  t20: `
O Update a parameter with gradient descent using a learning rate in percent|weight-gradient*rate/100
O Compute the gradient of squared error of a linear prediction with respect to its weight|2*(weight*x-target)*x
O Count trainable parameters of a dense layer with one bias per output|(inputs+1)*outputs
O Evaluate a directional derivative of a square using the tangent multiplier|2*primal*tangent
n Compute the updated running mean giving the previous estimate a percentage momentum|(momentum*old+(100-momentum)*batch)/100
O Count optimizer updates when accumulated batches include a final partial group|ceil(batches/accumulate)
kn Compute the number of causal attention links including self attention for one sequence|length*(length+1)/2
d Compute remaining dataset examples after filtering and then taking a bounded subset|min(requested,max(0,total-filtered))
k Count added padding tokens across two sequences padded to their longer length|abs(lengthA-lengthB)
w Compute the effective global batch from devices, local batch and accumulation steps|devices*localBatch*accumulation
O Calculate trainable adapter weights in two low-rank projections without biases|rank*(inputs+outputs)
E Compute a pairwise preference margin corrected for the reference model|(chosen-rejected)-(referenceChosen-referenceRejected)
w Estimate per-device memory with replicated weights and evenly sharded optimizer state|weights+optimizer/devices
w Estimate peak memory with sharded persistent state and one temporary gathered layer|persistent/worldSize+layer
w Compute blocks needed for a one-dimensional kernel using a ceiling grid|ceil(elements/threads)
w Count masked lanes in the last tile for a vector of any whole length|ceil(length/tile)*tile-length
w Compute the number of complete wavefronts that fit a workgroup|floor(workgroup/waveSize)
f Accept an export only if every operator is supported and its opset does not exceed the target|Supported && opset<=maximum && ShapeMatches
E Check absolute runtime output drift against an inclusive tolerance|abs(exported-reference)<=tolerance
w Select an optimization profile containing the requested batch size|minBatch<=batch && batch<=maxBatch
E Compare only runs with the same dataset version, matching metric and completed status|dataset==reference && SameMetric && Finished
U Promote a tracked model only after its registered version reproduces the run and beats the baseline|registered==tested && score>baseline && Reproduced
M Smooth a scalar with a previous weight expressed as a percentage|(previous*weight+current*(100-weight))/100
q Compute the maximum concurrent tasks limited by both CPUs and accelerators|min(floor(cpus/perTask),floor(gpus/perGpuTask))`,
  t21: `
If Route a completed response to typed parsing only without refusal or truncation|Complete && !Refusal && !Truncated && Schema
I Match a tool result to its outstanding use block exactly once|useId==resultId && Pending && !Consumed
I Pair the media and question from the same turn only when both are available|imageTurn==textTurn && Media && Question
I Parse a streamed object only once all chunks arrive and the completion marker is present|received==expected && Final && !Parsed
f Validate extracted records with required text ID and a nonnegative integer count|TextId && Integer && count>=0
N Bound reranking recall by the fraction of relevant documents already retrieved|relevantFound/relevantTotal
I Allow local invocation planning only when model access is approved in a supported region|Access && Region && model==approved
I Bind the selected endpoint to the expected deployment and pinned model version|deployment==target && version==pinned
I Compare managed runs only when project, location and revision match|Project && Location && version==reference
c Reuse downloaded weights only when the requested revision and artifact ID match the cache|revision==cached && SameArtifact
i Count free model memory after weights and context cache are allocated|memory-weights-cache
i Route a local client only when the loaded model ID and advertised listening port both match|Loaded && model==requested && port==clientPort
i Estimate packed weight bytes from parameter count and bits per weight, rounding up to full bytes|ceil(parameters*bits/8)
i Compute allocated token blocks for two requests with independent final partial blocks|ceil(first/block)+ceil(second/block)
i Compute uncached prompt tokens after a shared prefix match|max(0,tokens-prefix)
I Select a fallback only when the original request failed and routing policy and budget permit it|Failed && Allowed && estimate<=remaining
i Hide an unavailable model unless the active user is permitted and the service is healthy|!Permitted || !Healthy || !Loaded
B Start an inference event when all inputs are bound and queue capacity remains|Bound && active<capacity
W Suppress a repeated write on rerun when the same submission has already been stored|Rerun && event==saved && Stored
I Invoke a chain only when the previous output type matches its input and all variables are supplied|output==input && Complete
N Count fixed chunks needed after a first chunk and a positive stride allowing overlap|1+ceil(max(0,length-width)/stride)
N Admit documents only after a matching metadata filter and minimum relevance|Category && Tenant && score>=threshold
E Keep a compiled candidate only when validation improves on held-out data and cost stays within budget|quality>baseline && HeldOut && cost<=limit
e Compute a two-coordinate inner product for a query and document|qx*dx+qy*dy
e Compute squared L2 distance between two embeddings without taking a square root|(x-u)*(x-u)+(y-v)*(y-v)
e Filter a collection to the specified source and records at or above a minimum version|Source && revision>=minimum
e Reject a vector write when dimensions differ or the namespace is missing|size!=dimension || !Namespace
e Combine keyword and vector scores with percentage weight on the vector score|(vector*alpha+keyword*(100-alpha))/100
e Select a payload when both its tenant matches and the price lies in the inclusive range|tenant==viewer && price>=low && price<=high
e Limit results to the smaller of requested neighbors and eligible records in the loaded partition|choose(Loaded,min(k,eligible),0)
e Rank by cosine distance calculated as one minus cosine similarity from dot and nonzero norms|1-dot/(normA*normB)
g Count neighbors added by one graph expansion excluding repeats|max(0,neighbors-alreadySeen)
g Budget tokens for summaries from disjoint communities plus a global synthesis|communities*perSummary+synthesis
d Retain title and paragraph blocks while excluding headers and page numbers|(Title || Paragraph) && !Header && !PageNumber
d Count populated cells in a rectangular extracted table excluding empty positions|max(0,rows*columns-empty)
p Send low-confidence OCR words or empty spans for manual review|confidence<minimum || Empty
d Parse a document only when its detected type is supported and size is within limit|Supported && bytes<=limit && !Encrypted
g Resume a paused graph only from the matching thread and checkpoint|Paused && thread==request && Checkpoint
I Count delegated subtasks with one review per agent and a final reviewer|agents*(tasks+1)+1
I Terminate a group conversation on success or at the round budget|Solved || rounds>=budget
I Bind a plugin action only with a registered function and all mandatory arguments|Registered && required==bound && Allowed
f Retry an invalid structured response only with remaining attempts|!Valid && retries<limit
I Allow a generated action inside the approved sandbox and only with a permitted tool|Sandbox && Approved && Listed
I Route a request to a team member only when available and capable of handling the assigned task|Available && Capability && task==assigned
I Compute available working memory after core instructions and retained context|max(0,capacity-core-retained)
N Retrieve only consented memories from the current user above a match threshold|Consent && owner==user && similarity>=threshold
If Accept a tool call only after capability negotiation, schema validation and approval|Negotiated && Valid && Approved
I Apply a task update only to the matching nonterminal task with a newer sequence|task==target && !Terminal && sequence>current
R Stop a disposable execution when the deadline is reached or cancellation arrives|elapsed>=timeout || Cancelled
F Deduplicate an activity effect when a completed operation ID matches the retry|Completed && storedId==operationId
I Permit a handoff only to an approved recipient with a passing input guard|Approved && Guard && recipient==target
I Deny a file edit unless the requested path is in scope and the permission callback approves|!InScope || !CallbackApproved
I Apply a state delta only to the selected session and current invocation|session==selected && invocation==current
I End orchestration after all workers return or the remaining step budget reaches zero|returned==workers || remaining==0`,
  t22: `
E Compute pass rate over completed cases excluding skipped ones from the denominator|passed/(total-skipped)
E Permit a scoring run only when every sample has a target and solver output|outputs==samples && targets==samples
E Score a multiple-choice item by whether the correct option has a strictly larger likelihood|correct>alternative
N Compute faithfulness from supported statements divided by all extracted claims|supported/claims
E Require both relevance and correctness to meet the configured minimum|min(relevance,correctness)>=minimum
E Fail a prompt comparison when the new score drops more than the allowed margin|baseline-score>margin
M Compute latency outside a single nested child run|parent-child
M Total trace cost from input and output tokens with distinct unit prices|prompt*inputRate+completion*outputRate
M Count traces requiring inspection when error and slow sets overlap|errors+slow-both
N Accept a grounded response only if context relevance and answer relevance independently clear their cutoffs|context>=contextFloor && answer>=answerFloor
E Flag feature drift when the absolute change in mean exceeds twice the reference spread|abs(recent-reference)>2*spread
E Compare evaluation runs only on the same dataset revision and scorer version|dataset==baseline && version==scorer
p Compute rectangular annotation area from its width and height|width*height
E Send a record to adjudication when the two labels disagree or either reviewer abstains|labelA!=labelB || Abstained
U Estimate workers for queued batches at a fixed capacity per worker|ceil(batches/perWorker)
U Route traffic to a candidate only after readiness and within its percentage allocation|Ready && bucket<share
g Run a pipeline step when every input artifact is present and its upstream jobs succeeded|supplied==required && Successful
d Reject a stored feature if recorded after prediction time or older than allowed|recorded>prediction || prediction-recorded>ttl
p Convert a pixel to grayscale with course weights of 30 percent red, 60 green and 10 blue|(3*red+6*green+blue)/10
p Preserve aspect ratio by scaling the height to match a new width|oldHeight*newWidth/oldWidth
v Convert a horizontal landmark given in percentage points to image coordinates|percent*width/100
p Discard a detection below confidence or suppressed by a higher-scoring overlap|confidence<minimum || Suppressed
p Count foreground pixels in the union of two overlapping segmentation masks|first+second-overlap
p Keep a region proposal if its class matches and the overlap score clears the evaluation threshold|ClassMatch && overlap>=threshold
t Compute word error rate including substitutions, deletions and insertions|(substitutions+deletions+insertions)/referenceWords
t Convert audio samples to seconds at a known sampling rate|samples/sampleRate
t Permit a synthetic narration export only with permission and matching transcript and speaker selection|Authorized && ScriptMatches && VoiceMatches
p Accept a revision with intended object count and untouched protected pixels|objects==requested && modifiedProtected==0
p Match an output to the requested aspect ratio using cross multiplication|width*ratioHeight==height*ratioWidth
p Limit a fill to selected pixels excluding protected pixels inside the mask|selected-protectedInside
p Compute latent grid elements using integer downsampling on both dimensions|floor(width/factor)*floor(height/factor)
g Allow sampler execution only after model, conditioning, and latent input are connected|Model && Conditioning && Latent
p Count denoising evaluations for a fixed number of evaluations per step|steps*perStep
u Estimate frame count from duration and frame rate|duration*fps
u Reject a clip if identity continuity fails or the observed cut count exceeds the shot budget|!Continuous || cuts>allowed
t Compute encoded frames after trimming a clip from the start and end, never negative|max(0,duration-head-tail)*fps
y Bootstrap the next value on a time limit but return only immediate reward on true termination|reward+choose(Terminated,0,next*discount/100)
y Count rollout samples collected across parallel environments|environments*steps
w Compute training batches worth of samples across workers and their environments|workers*envs*fragment
y Count actions in complete agent cycles minus turns skipped after termination|agents*cycles-skipped
y Integrate velocity with constant force over a step for a positive mass|velocity+force*dt/mass
v Compute sensor observations per simulation tick across parallel scenes|scenes*sensors*channels
q Calculate waiting time before a server next becomes free|max(0,available-arrival)
q Compute next population after simultaneous births and removals|population+births-deaths
q Activate an inactive cell only when it reaches the neighborhood threshold|!Active && neighbors>=minimum`,
  t23: `
V Fold a constant multiply followed by a constant add|operand*multiplier+constant
V Accept a call when argument count matches and all expressions type check|arity==parameters && Typed
V Count loop iterations after unrolling by a positive factor excluding the remainder|floor(iterations/factor)
f Accept a parenthesized parse only when depth returns to zero, every prefix is valid and input is exhausted|depth==0 && PrefixValid && End
g Compute the new byte endpoint after replacing a source span|start+replacementBytes
V Compute the next program counter for a taken relative branch or a four-byte fall-through|pc+choose(Taken,offset,4)
V Fit a guest image and memory reservation within the emulator allocation|image+reserved<=allocated
M Compute instructions retired per processor cycle|instructions/cycles
M Estimate hotspot share from sample counts as a percentage|100*hotSamples/allSamples
w Compute time in either of two overlapping GPU kernels|durationA+durationB-overlap
w Count directed messages for an all-to-all exchange excluding self|ranks*(ranks-1)
w Compute the expected reduction sum of the integers one through n|n*(n+1)/2
s Verify a mutual exclusion invariant over two critical-section flags|!(FirstInside && SecondInside)
s Count newly explored states after excluding previously visited successors|successors-seen
h Count candidate pairs of distinct atoms in an unrestricted directed relation|atoms*(atoms-1)
s Check a loop variant remains nonnegative and strictly decreases|after>=0 && after<before
h Apply implication elimination only when the premise is proved and the implication is available|Premise && Implication
h Complete induction only with a proved base case and step for an arbitrary index|Base && Step && Arbitrary
h Close a proof only when no remaining goals or deferred assumptions exist|goals==0 && deferred==0
s Accept an integer witness satisfying a sum constraint and a capacity bound|x+y==total && x<=cap
s Flag a reachable deadlock when no transition is enabled before termination|Reachable && enabled==0 && !Terminated
s Compute probability of two independent events given their percentages|first*second/10000
g Compute undirected graph density ignoring self loops for at least two nodes|2*edges/(nodes*(nodes-1))
g Compute weighted degree by adding incident weights from three neighbors|north+east+south
h Mark a class inconsistent when it inherits both disjoint superclasses|Left && Right && Disjoint
h Join triples when the first object equals the second subject|object==subject
h Infer type membership through a subclass axiom on an asserted instance|Asserted && child==typeId && Subclass
d Count matching solution mappings after joining repeated compatible bindings|leftMatches*rightMatches
h Derive a transitive assertion when both links share an intermediate and the property is transitive|middleA==middleB && Transitive
h Count triples after a graph union removes duplicates|graphA+graphB-shared
s Minimize total cost by taking the cheaper of two feasible schedules|min(firstSetup+firstRun,secondSetup+secondRun)
s Compute absolute optimization gap between incumbent and certified bound|abs(incumbent-bound)
y Compute one forward Euler state update for a constant derivative|state+derivative*step`,
  t24: `
Q Retain papers within an inclusive year window whose title contains the topic|year>=fromYear && year<=toYear && Topic
Q Count unique papers reached through both references and citations|references+citations-overlap
Q Choose a newer preprint revision only if the base identifier is unchanged|SamePaper && revision>saved
Q Limit proceedings search to peer-reviewed items from the selected conference|Reviewed && venue==conference && Proceedings
Q Include an article with the requested publication type and a matching abstract|kind==requested && Abstract
Q Include a study only when both terms are in the title or a supported indexed synonym matches|(FirstTitle && SecondTitle) || Synonym
Q Count result pages needed to exhaust a work collection|ceil(works/pageSize)
Q Reconcile a DOI when the normalized identifier matches and the publication year agrees|DoiMatch && onlineYear==reference
Q Retain extracted evidence only if the study meets inclusion rules and the source passage is available|Eligible && Passage && Checked
Q Compute support fraction among relevant non-abstaining studies|support/(support+against)
Q Flag a citation for inspection when a conflicting context exists or its source was withdrawn|conflicts>0 || Withdrawn
g Count new papers added by following links after excluding known and duplicate items|max(0,found-known-duplicates)
g Compute similarity as shared references divided by union size|shared/(first+second-shared)
g Keep a paper in an alert when it is newer than the prior scan and part of the target network|publication>lastScan && Linked
Q Merge two citation records only for the same normalized DOI and preserve the union of attachments|choose(SameDoi,leftFiles+rightFiles-shared,0)
c Count unique library items after removing duplicate records across imports|existing+imported-duplicates
c Resolve a citation only if the bibliography is linked and the key exists exactly once|Linked && matches==1
c Compute unresolved distinct references from total cited keys and resolved keys|cited-resolved
c Render a computed result only when the execution succeeded on the current data revision|Successful && version==currentData
c Count pages included by the table of contents after excluding drafts|pages-drafts
c Confirm the registered analysis plan predates observation of outcomes and was frozen|registered<observed && Frozen
c Release a new version only when the archive is complete and the version-specific identifier changed|Complete && current!=previous
c Report data package bytes from files, metadata and licensing documentation|data+metadata+license
U Publish a tag only when its commit equals the verified artifact revision|target==verified && Checks
P Start a reproducible notebook only when the requested revision resolves and environment setup completes|Resolved && Built && runtime==pinned`,
  x01: `
d Count paid IDs exactly once after removing paid retry rows|paidRows-repeatedPaid
E Accept an answer only if it returns the requested fields and agrees with the hand count|Fields && predicted==observed
N Include the policy passage only when relevant and within remaining context|Relevant && passage+history<=capacity
E Compare roles fairly only with the same task, blinded labels and identical evaluation cases|SameTask && Blind && cases==control
f Reject any response with extra fields or excessive length|extras>0 || length>maximum
f Require both a typed identifier and an integer quantity with no unexpected properties|TextKey && Integer && extras==0
E Compute zero-shot accuracy before demonstrations are introduced|correct/examples
E Fit equal-length demonstrations in the available budget after reserving the query|max(0,floor((budget-query)/perExample))
g Determine critical path with parallel retrieval and inspection before synthesis|max(retrieve,inspect)+synthesis
E Keep a revision only when it fixes more defects than it introduces and preserves all required behavior|fixed>introduced && Preserved
k Count tokens to remove while protecting instructions and output reservation|max(0,history+instructions+response-window)
d Reconcile parsed file rows excluding the header and deliberately skipped blanks|lines-1-blanks
p Map a detected horizontal coordinate from a cropped image back to the source|cropLeft+localX
t Convert a frame number to seconds and add a clip-start offset|frame/fps+start
Q Stop a literature screen when both the target population and the inclusion rule match|Population && Included && Original
Q Reject a quoted claim when its passage is missing, contradicted or from a withdrawn study|!Passage || Contradiction || Withdrawn
T Accept generated code only after a failing regression turns green without modifying tests|RedBefore && GreenAfter && !TestsChanged
Z Count out-of-scope files in a proposed patch|modified-authorized
D Select a candidate cause when its removal resolves the failure and reintroduction restores it|Resolved && Reproduced && Controlled
d Compute a corrected average after removing one duplicated observation from at least two rows|(total-duplicate)/(rows-1)
I Prefer a local calculator when arithmetic is exact and all operands are available|Exact && Complete && Local
I Bind an action only to a pending request with a matching identifier and validated arguments|pending==reply && Active && Valid
A Expire a memory if consent was withdrawn or retention time elapsed|Withdrawn || age>=retention
N Report evidence coverage as grounded claims divided by verifiable claims|grounded/verifiable
g Count successful independent branches needed before the join may proceed|max(0,required-finished)
N Flag an unsupported number if the cited table disagrees or contains no matching row|claimed!=observed || !Row
E Abstain if estimated confidence is below threshold or retrieval produced conflicting sources|confidence<floorValue || Conflict
E Compute net paired wins by subtracting losses from wins while ignoring ties|wins-losses
k Compute budget left after input and output token charges|budget-input*inRate-output*outRate
T Check a proposed subtotal against two line items and their disjoint refund|claim==first+second-refund
A Block sharing of an identifier unless removed or covered by explicit consent|Identifier && !Removed && !Consent
I Require approval before any unapproved write or external send|(Write || Send) && !Approved
E Reject a candidate introducing a critical regression even with higher overall accuracy|critical>0 || candidate<baseline
T Use deterministic handling when rules are complete and ambiguity is absent|RuleComplete && !Ambiguous`,
  x02: `
S Flag a changed working tree or mismatched base before planning|!Clean || branch!=expected
g Reject an architectural dependency from core to an outer adapter|CoreSource && OuterTarget
D Permit editing only after a failing case is reproduced on the current revision|Failed && revision==tested && Inspected
T Accept a change only if its required checks and forbidden-change checks pass|passed==required && forbidden==0
g Count downstream dependents requiring checks after removing duplicate paths|max(0,reachable-repeated)
g Compute elapsed implementation time with preparation, parallel edits and a final verification|prep+max(service,client)+verify
A Submit a write only when its path and action match the approved scope|AuthorizedPath && CanWrite && owner==requester
Z Apply a patch only to the inspected revision with a clean diff base|inspected==head && BaseMatches
m Count unreviewed changed lines after excluding reviewed additions and deletions|changed-addedReviewed-removedReviewed
Z Fail scope review if a dependency or generated file changed without approval|(Dependency || Generated) && !Approved
T Count failing checks hidden by an implementation that also weakened the tests|max(0,independent-reported)
E Compute the portion of acceptance criteria evidenced by a passing test|covered/requirements
D Reopen a regression when a fix passes its original case and fails a new edge case|OriginalPassed && !BoundaryPassed
G Recover the pre-edit state without removing uncommitted user changes|restored==before && UserEditIntact
c Accept a decision record with a linked alternative, observed evidence and stated reversal condition|Alternative && Evidence && Reversible
r Compute net time saved after review and rework|manual-agent-review-rework`,
  x03: `
G Identify a dirty tree when the working version differs from the index or the index differs from HEAD|working!=staged || staged!=head
S Commit locally after identity is set and at least one path is staged|Identity && staged>0
G Accept an abbreviated revision only when it resolves to one object of the requested type|objects==1 && TypeMatches
G Count reachable changes after a known base on a linear history|tipIndex-baseIndex
G Reject a normal push if the remote tip is not an ancestor of the intended new head|!Ancestor && remote!=head
G Permit checkout when local changes would not be overwritten|Clean || !Overlap
m Identify a content conflict when both sides differ from base and differ from each other|left!=base && right!=base && left!=right
U Merge only after checks succeeded on the latest head and all threads closed|tested==head && Success && openThreads==0
G Ignore an untracked matched file unless a later exemption applies|!Tracked && Matched && !Exempt
m Calculate rewritten commits after squash and drop counts|commits-squashed-dropped
G Revert a published change by appending one compensating commit rather than moving history|priorCount+1
G Preserve a displaced tip when a reachable recovery ref points to the recorded object|target==lost && Reachable && Named
G Update the parent only when the recorded submodule points to a reachable commit|Recorded && Reachable && recorded==target
5 Bound binary search probes for a positive number of candidate revisions|ceil(log2(candidates))
U Reject a release when a required hook failed or its checks are missing|!HookPassed || missing>0
G Estimate bytes spared by reusing a shared asset across branches|max(0,branches-1)*bytes
g Count new distinct objects after content deduplication|max(0,submitted-alreadyStored)
m Detect divergent histories with independent new commits on both sides|ahead>0 && behind>0
U Publish only a reviewed and approved revision on the protected branch|Protected && Approved && head==reviewed
g Resolve an object reference only if the object exists and its kind agrees with the expected type|Exists && kind==expected
Gm Preserve a user edit during recovery only when the recovered tip is correct and no unrelated files changed|rescue==lost && UserEdit && unrelated==0`,
  x04: `
U Estimate outage duration for a serial full application restart|stop+migrate+start
g Detect an internal boundary breach when a module reads another module's private table|Private && reader!=owner
H Compute end-to-end latency of a gateway with two parallel service calls|gateway+max(account,inventory)
F Count committed event effects after filtering retries and discarded distinct invalid messages|max(0,deliveries-retries-invalid)
f Reject a consumer when its required service version exceeds provider support|minimum>supported
g Enforce inward dependencies using lower numbers for inner layers|destination<=source
T Replace an adapter only if the port contract and all independent fixtures still pass|Contract && passed==fixtures
h Reject domain code when it imports a framework or a persistence detail|Framework || Storage
q Calculate minimum majority agreement for a cluster|floor(nodes/2)+1
F Estimate cold invocation duration adding initialization only on a cold start|work+Cold*init
A Isolate rows by matching authenticated tenant and permitted role|tenant==session && Granted
m Flag an offline conflict when the server advanced and a local edit remains pending|remote>base && Pending
g Choose an interchangeable strategy only if it meets the interface and satisfies the latency budget|Compatible && elapsed<=budget
r Calculate maintenance hours saved over several releases after paying down debt|releases*(old-newTime)-investment
r Estimate break-even periods from up-front cost divided by positive net savings, rounded up|ceil(cost/savings)
g Count requirements with no mapped passing test|max(0,total-tested)
U Block a breaking migration until all dependent clients are upgraded|Breaking && upgraded<clients
o Permit keyboard completion when all interactive fields are reachable and focus can exit|reachable==controls && CanExit`,
  x05: `
g Count unordered pairs drawn without replacement|n*(n-1)/2
h Express logical implication using negation and disjunction|!Premise || Conclusion
d Compute cardinality of a union after subtracting the intersection|first+second-both
a Compute the determinant of a two by two matrix in row-major order|a*d-b*c
a Evaluate the derivative of x cubed at the supplied point|3*x*x
a Differentiate x squared times y with respect to x|2*x*y
y Take a forward Euler step for growth rate times current state|value+step*rate*value
r Compute the probability both independent Bernoulli trials succeed given percentages|p*q/10000
a Compute variance of two equally weighted observations|(x-y)*(x-y)/4
r Update prior odds by a likelihood ratio and convert to probability|prior*ratio/(1+prior*ratio)
s Compute one gradient descent update on a squared distance using a percent step|x-2*step*(x-center)/100
a Estimate a derivative using centered differences from two samples distance h on either side|(upper-lower)/(2*h)
z Compute entropy in bits of independent uniform draws|draws*log2(alphabet)
g Count undirected edges from a sum of vertex degrees|degreeSum/2
w Count comparisons in a triangular loop over unordered pairs|length*(length-1)/2
lr Compute a difference in differences across two groups|treatedAfter-treatedBefore-(controlAfter-controlBefore)
6 Compute the number of units needed for equal cells in a two-factor factorial design|levelsA*levelsB*perCell
q Compute expected one-step state value using a transition probability percentage|(prob*nextA+(100-prob)*nextB)/100`,
  x06: `
O Fire the unit when weighted input plus bias reaches threshold|weight*input+bias>=threshold
O Compute a two-layer output using a hidden rectified linear unit and scalar readout|readout*max(0,weight*x-bias)
p Compute the valid convolution output length for unit dilation and positive stride|max(0,1+floor((length-kernel)/stride))
y Update a linear recurrent state from previous state and current input|recurrent*previous+incoming*input
y Blend retained state and candidate with a percentage update gate|(previous*(100-gate)+candidate*gate)/100
n Return a normalized weighted average of two value vectors in one coordinate|(a*v1+b*v2)/(a+b)
nk Count all attention score entries across all heads and layers for a square sequence|heads*tokens*tokens*layers
a Compute squared reconstruction error over two coordinates|(x-a)*(x-a)+(y-b)*(y-b)
O Reparameterize a one-dimensional latent with a supplied noise draw|mean+deviation*noise
E Count discriminator steps across cycles with a fixed ratio per generator update|cycles*updates*ratio
p Take a simplified denoising step subtracting the predicted noise scaled by a percentage|noisy-rate*estimate/100
g Mean-aggregate three neighboring scalar messages|(left+center+right)/3
w Compute selected expert calls per token limited by available experts|tokens*min(topK,experts)
y Compute an output from a scalar state update with input feedthrough|c*(a*prior+b*input)+d*input
n Fuse two modality scores giving the first a percentage weight and the second the remainder|(image*weight+text*(100-weight))/100
y Compute a temporal difference error from reward and a discounted next value|reward+discount*next/100-current
k Count masked training targets in equal batches using floor per sequence|batch*floor(length*maskPercent/100)
E Measure forgetting as peak historical score minus the current task score|peak-current
O Count trainable parameters after freezing backbone layers of equal size|allWeights-frozen*perLayer
O Apply a gradient update to a task-adapted parameter using an outer step in percent|adapted-outer*gradient/100
h Accept a neural prediction only if confidence clears the cutoff and the symbolic constraint holds|confidence>=threshold && Consistent`,
  x07: `
g Compute the right child index in a zero-based binary heap|2*index+2
V Accept a two-state parity machine after an even number of toggle symbols starting in the accepting state|toggles%2==0
h Apply a typed function only to a matching argument with a binding in scope|boundType==argument && InScope
V Report a bounded search as inconclusive when time expired without observing a halt|Expired && !Halted
w Estimate work for two nested length-n loops plus a linear cleanup|n*n+n
V Compute an array element address from base plus stride times index|base+stride*index
q Count pages needed for a process after rounding up a partial final page|ceil(bytes/pageSize)
F Commit a proposal with a strict majority only in the current term|votes*2>members && term==current
J Identify a lost update when both writers see the same revision without coordination|readA==readB && BothWrote && !Serialized
U Compute service capacity left after independent replica failures|max(0,replicas-failed)*rate
s Detect a counterexample when a reachable state violates the invariant|Reachable && !Invariant
h Detect disjoint memberships asserted for the same entity|Disjoint && first==second
h Derive the conclusion when two premises satisfy a conjunctive implication|First && Second && Rule
s Determine if three assigned colors are pairwise different|a!=b && b!=c && a!=c
g Compute an A-star priority from path cost and remaining estimate|cost+estimate
r Compute net expected utility from a percentage success probability, gain and loss|(chance*gain-(100-chance)*loss)/100
3 Detect a pure equilibrium when neither player can gain by unilateral deviation|rowPayoff>=rowAlternative && colPayoff>=colAlternative
g Count interface pairs requiring review in a fully connected system|components*(components-1)/2
y Compute a proportional correction from signed error|gain*(reference-measurement)
l Flag a possible common cause associated with both variables before interpreting a direct association|LinkedX && LinkedY && !Controlled
y Compute the velocity update from inertia, attraction and repulsion|inertia*velocity+attraction-repulsion
q Determine whether a threshold activates after simultaneous neighbor updates|activeNeighbors>=threshold && !PreviouslyActive
y Choose adaptation only if expected improvement covers switching cost and uncertainty margin|benefit>cost+margin
E Calculate survivors after retaining elites and selecting offspring within a population cap|min(capacity,elite+offspring)
q Count new agents after reproduction within the remaining carrying capacity|min(births,max(0,capacity-current))
I Retrieve a memory only when cue strength and activation both pass independent floors|cue>=required && activation>=cutoff
T Accept a synthesized candidate only if all examples and property tests pass|examples==matched && ViolationsAbsent
r Reject a proposed mechanism when a held-out observation lies outside its prediction interval|observed<lower || observed>upper`,
  x08: `
S Count saved files in a folder after additions and moves out|before+saved-moved
L Trace a variable after multiplying its initial value and adding a constant|start*factor+offset
GT Accept a change after all reviewed files are staged and the regression passes|staged==reviewed && Passes
H Calculate request time remaining after validation and data access|timeout-validate-query
g Flag a contract change that strands any consumer without a compatible version|compatible<consumers && Changed
U Roll back when either latency or error count exceeds its budget|latency>target || failures>budget
N Reject an unsupported generated claim or a response with missing evidence|!Supported || missing>0
g Compute usable capacity of a two-stage serial service chain|min(ingress,storage)
m Permit migration only when both teams accept the contract and reversal was tested|SourceReady && ConsumerReady && Rollback
r Compare two implementations by normalized runtime per completed task|timeA/countA-timeB/countB
Q Support a preregistered effect only when the lower bound exceeds the margin on unseen data|lower>margin && HeldOut
r Keep an invention claim open only when a new mechanism beats the best baseline and survives a competing explanation|score>best && Novel && AlternativeTested`,
  x09: `
g Detect a mediator candidate only when the input affects the intermediate and the intermediate affects the outcome|FirstLink && SecondLink && Controlled
Q Measure prior-art coverage as searched eligible collections over planned collections|searched/planned
Q Count unresolved questions after subtracting distinct answered questions|max(0,questions-resolved)
E Compute the shortfall from required performance after measuring the strongest available method|max(0,required-best)
r Mark an observation as refuting the registered interval prediction|observation<minimum || observation>maximum
y Compute a modeled state after a constant input and proportional loss|initial+inflow-initial*lossRate/100
E Select a tool only when its output supports the measure and fits the resource budget|Compatible && cost<=budget && Repeatable
U Accept an experimental build only when the environment and input revisions match the registration|environment==frozen && input==dataset
r Calculate reduction in runtime relative to a matched baseline as a percentage|100*(baseline-candidate)/baseline
6 Select a discriminating observation when only one of two competing hypotheses predicts it|FirstPredicts!=SecondPredicts
r Calculate a lower confidence bound from estimate, standard error and specified multiplier|estimate-multiplier*standardError
c Confirm replication when revisions agree and the absolute difference is within tolerance|SameRevision && abs(original-repeat)<=tolerance
Q Require evidence of novelty, replication and an effect above the preregistered threshold|Novel && Replicated && effect>threshold
b Require new responses for every objection after a revision|responses==objections && current==examined && Independent
c Release an archive only with complete sources, data permissions, instructions and a clean rerun|Sources && Permission && Instructions && Reproduced`,
  x10: `
P Recreate only with matched runtime and lockfile and a clean install|version==pinned && LockMatches && Clean
D Verify the corrected result after applying an increment before a scale factor|(initial+addition)*scale
X Detect a portability discrepancy between downward rounding and truncation on a signed quotient|floor((a-b)/divisor)!=trunc((a-b)/divisor)
G Protect a recovered tip and retain all user edits before accepting a repair|Recovered && preserved==edits
P Identify dependency drift when restored revision differs from locked revision|restored!=locked
B Allow a generated write only after policy, ownership and validation checks|Allowed && Owns && Valid
J Compute the committed balance after a debit and an ignored retry|balance-debit
T Report surviving defects after the independent suite kills mutants|max(0,total-detected)
U Determine extra instances needed to serve peak requests after a one-instance failure|max(0,ceil(peak/capacity)+1-running)
M Measure total recovery duration from detection, mitigation and restoration|detection+mitigation+restore
O Compute a numerical loss gradient using a two-sided central difference|(plus-minus)/(2*epsilon)
r Require a held-out result, competing baseline and reproducible archive for a contribution|HeldOut && Compared && Rerun`,
  x11: `
S Verify scope by matching working directory and revision before edits|AtRoot && current==target
T Compute acceptance shortfall after mapping tests to requirements|max(0,criteria-covered)
g Release a planned change only after every prerequisite has been inspected|reviewed==dependencies && RiskRecorded
Z Fail a patch that changes extra paths or drops a user edit|outside>0 || !EditPreserved
T Confirm a regression test discriminates the broken and repaired versions|FailsBefore && PassesAfter && Independent
G Recover a known baseline while retaining unrelated staged changes|head==baseline && StagedSafe
r Compute agent advantage after accounting for manual review time|manualTime-agentTime-reviewTime
Z Defend a proposed change only with evidence covering every edited path and a tested reversal|explained==changed && TestedRollback`,
  defense: `
rb Require two independent approvals on one revision with every objection answered and distinct challenges|FirstApproval && SecondApproval && SameRevision && unanswered==0 && Distinct`,
};
