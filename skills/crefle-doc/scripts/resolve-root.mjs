#!/usr/bin/env node
import { realpathSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const skillDir = realpathSync(join(scriptDir, '..'))
const packageRoot = realpathSync(join(skillDir, '..', '..'))

process.stdout.write(packageRoot + '\n')
