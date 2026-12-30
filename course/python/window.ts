// A small headless stand-in for the Tk controls this course teaches.
// The learner writes ordinary tkinter imports. The phone sends only control
// text and button positions across the worker boundary. No HTML is evaluated.
export type WindowClick = { button: number; entries: string[] };
export type WindowView = {
  title: string;
  widgets: { kind: "label" | "entry" | "button"; text: string }[];
};

export function isWindow(value: unknown): value is WindowView {
  if (!value || typeof value !== "object") return false;
  const { title, widgets } = value as WindowView;
  return (
    typeof title === "string" &&
    title.length <= 100 &&
    Array.isArray(widgets) &&
    widgets.length <= 16 &&
    widgets.every(
      (item) =>
        item &&
        ["entry", "label", "button"].includes(item.kind) &&
        typeof item.text === "string" &&
        item.text.length <= 500,
    )
  );
}

export const windowRuntime = String.raw`import types
from unittest.mock import patch
tk=types.ModuleType("tkinter")
class Tk:
    def __init__(self):
        self.caption="tk"
        self.controls=[]
        self.started=False
        state["root"]=self
    def title(self,value=None):
        if value is None:return self.caption
        self.caption=str(value)
    def mainloop(self):
        self.started=True
    def winfo_children(self):
        return list(self.controls)
    def snapshot(self,clicks):
        if not self.started:raise ValueError("Start the window with mainloop() after placing your controls.")
        if len(clicks)>16:raise ValueError("Start a fresh preview after 16 button presses.")
        for click in clicks:
            entries=iter(click["entries"])
            for control in self.controls:
                if isinstance(control,Entry):control.text=next(entries,"")
            action=self.controls[click["button"]]
            if not isinstance(action,Button):raise ValueError("Run the window again after changing the layout.")
            action.invoke()
        return {"title":self.caption[:100],"widgets":[{"kind":w.kind,"text":w.text[:500]} for w in self.controls]}
class Control:
    def __init__(self,master=None,*,text="",command=None):
        self.master=master or state.get("root")
        if not isinstance(self.master,Tk):raise TypeError("Make a window with Tk() first.")
        self.text=str(text)
        self.command=command
    def pack(self,**options):
        if self not in self.master.controls:self.master.controls.append(self)
        if len(self.master.controls)>16:raise ValueError("Use up to 16 controls in this preview.")
    def cget(self,key):
        if key!="text":raise KeyError(key)
        return self.text
    __getitem__=cget
    def __setitem__(self,key,value):
        if key!="text":raise KeyError(key)
        self.text=str(value)
    def configure(self,**settings):
        for key,value in settings.items():self[key]=value
    config=configure
class Label(Control):
    kind="label"
class Entry(Control):
    kind="entry"
    def __init__(self,master=None):
        super().__init__(master)
    def get(self):
        return self.text
    def insert(self,index,text):
        at=len(self.text) if index=="end" else int(index)
        self.text=self.text[:at]+str(text)+self.text[at:]
    def delete(self,first,last=None):
        first=int(first)
        stop=len(self.text) if last=="end" else int(last) if last is not None else first+1
        self.text=self.text[:first]+self.text[stop:]
class Button(Control):
    kind="button"
    def invoke(self):
        if self.command is not None:return self.command()
tk.Tk,tk.Entry,tk.Label,tk.Button,tk.END=Tk,Entry,Label,Button,"end"
stack.enter_context(patch.dict(sys.modules,{"tkinter":tk}))`;
