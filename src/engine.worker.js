import { createHost } from './engine-core.js'
const handle = createHost((m) => postMessage(m))
onmessage = (e) => handle(e.data)
