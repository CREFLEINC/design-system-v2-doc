import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, realpathSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = realpathSync(join(dirname(fileURLToPath(import.meta.url)), '..'))
const SKILL_DIR = join(ROOT, 'skills', 'crefle-doc')

describe('crefle-doc deployment root resolver', () => {
  it('resolves the package root when Codex loads the skill through a symlink', () => {
    const consumer = mkdtempSync(join(tmpdir(), 'crefle-doc-consumer-'))
    const link = join(consumer, '.agents', 'skills', 'crefle-doc')

    try {
      mkdirSync(dirname(link), { recursive: true })
      symlinkSync(SKILL_DIR, link, 'dir')

      const output = execFileSync('node', [join(link, 'scripts', 'resolve-root.mjs')], {
        encoding: 'utf8',
        stdio: 'pipe'
      })

      expect(output.trim()).toBe(ROOT)
    } finally {
      rmSync(consumer, { recursive: true, force: true })
    }
  })
})
