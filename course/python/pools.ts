// Pyodide has no native worker threads or child processes. Execute each
// submitted job in the Python sandbox, in order. This checks the selected
// executor, arguments, results and cleanup, never timing or real scheduling.
export const poolRuntime = String.raw`import concurrent, concurrent.futures, types, copy
from unittest.mock import patch
real_future=concurrent.futures.Future
state["pools"]=[]
class Pool:
    def __init__(self,max_workers=None):
        if type(max_workers) is not int or max_workers<1:
            raise ValueError("Give this pool a positive whole number of workers.")
        self.limit=max_workers
        self.jobs=[]
        self.retrievals=[]
        self.closed=False
        state["pools"].append(self)
    def __enter__(self):
        return self
    def __exit__(self,*args):
        self.closed=True
    def submit(self,fn,*args,**kwargs):
        if self.closed:raise RuntimeError("The pool is already closed.")
        if not callable(fn):raise TypeError("Send the function itself to the worker.")
        process=self.kind=="process"
        if process and ("<locals>" in fn.__qualname__ or fn.__name__=="<lambda>"):
            raise ValueError("Define the process worker at the top level of the file.")
        self.jobs.append((fn,args))
        owner=self
        class Job(real_future):
            def result(self,*args,**kwargs):
                owner.retrievals.append(len(owner.jobs))
                return super().result(*args,**kwargs)
        future=Job()
        try:
            if process:args,kwargs=copy.deepcopy((args,kwargs))
            answer=fn(*args,**kwargs)
            future.set_result(copy.deepcopy(answer) if process else answer)
        except Exception as e:
            future.set_exception(e)
        return future
    def map(self,fn,items):
        pending=[self.submit(fn,item) for item in items]
        return (job.result() for job in pending)
class ThreadPoolExecutor(Pool):
    kind="thread"
class ProcessPoolExecutor(Pool):
    kind="process"
module=types.ModuleType("concurrent.futures")
module.ThreadPoolExecutor=ThreadPoolExecutor
module.ProcessPoolExecutor=ProcessPoolExecutor
stack.enter_context(patch.object(concurrent,"futures",module))
stack.enter_context(patch.dict(sys.modules,{"concurrent.futures":module}))`;
