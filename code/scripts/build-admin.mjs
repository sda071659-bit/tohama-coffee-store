import { spawnSync } from 'node:child_process'
import path from 'node:path'

const codeDir = process.cwd()
const viteBin = path.join(codeDir, 'node_modules', 'vite', 'bin', 'vite.js')

const res = spawnSync(process.execPath, [viteBin, 'build'], {
  cwd: codeDir,
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_APP_MODE: 'admin',
    VITE_BASE: process.env.VITE_ADMIN_BASE || '/',
    VITE_OUT_DIR: process.env.VITE_OUT_DIR || 'dist-admin',
  },
})

process.exit(res.status ?? 1)
