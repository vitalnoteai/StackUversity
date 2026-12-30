// Bundled with the app. The build pins this precise script in both CSPs.
// No student text or runtime bytes are ever interpolated into the document.
export const launcher = String.raw`
if (parent !== window && self.origin === "null") {
  let worker, url, state = "boot"
  const send = (type, text) => parent.postMessage({type, text}, "*")
  function closeWorker() {
    if (worker) worker.terminate()
    if (url) URL.revokeObjectURL(url)
    state = "closed"
  }
  function fail() {
    closeWorker()
    send("error")
  }
  addEventListener("pagehide", closeWorker)
  addEventListener("message", event => {
    if (event.source !== parent) return
    const {type, assets, program} = event.data
    try {
      if (type === "init" && state === "boot") {
        state = "starting"
        const source = [assets[0], "\n", assets[1], "\n", assets[2]]
        url = URL.createObjectURL(new Blob(source, {type:"text/javascript"}))
        worker = new Worker(url)
        worker.onerror = worker.onmessageerror = fail
        worker.onmessage = ({data}) => {
          if (state === "starting" && data?.pythonReady === true) {
            state = "ready"
            send("ready")
          } else if (state === "running") {
            closeWorker()
            send("result", String(data).slice(0, 60000))
          } else fail()
        }
        const bytes = assets.slice(3)
        worker.postMessage({bytes, waitForProgram:true}, bytes)
      } else if (type === "run" && state === "ready") {
        state = "running"
        worker.postMessage({program})
      }
    } catch { fail() }
  })
  send("boot")
}
`;
