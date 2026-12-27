import { defineConfig } from 'vite'
import { existsSync } from 'node:fs'
const bundled = existsSync('public/tilawa/models')
export default defineConfig({
  base: './',
  define: { __MODEL_BUNDLED__: JSON.stringify(bundled), __TEST__: JSON.stringify(!!process.env.RATTIL_TEST) },
  // نسخة CPU وحدها من onnxruntime: أصغر، ولا يحتاج المحرك غيرها
  resolve: { alias: { 'onnxruntime-web/all': 'onnxruntime-web/wasm' } },
  worker: { format: 'es' },
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 4000 },
})
