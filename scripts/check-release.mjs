import process from 'node:process'
import { loadEnv } from 'vite'
import { checkDeployment } from '../src/config/options.ts'

const platform = process.argv[2]
try {
  checkDeployment(platform, loadEnv('production', './env'))
  console.log(`发布配置检查通过：${platform}`)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
