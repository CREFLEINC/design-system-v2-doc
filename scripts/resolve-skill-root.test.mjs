import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, mkdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = realpathSync(join(dirname(fileURLToPath(import.meta.url)), '..'))
describe('crefle-doc deployment root resolver', () => {
  it('resolves one installed package root through both Codex and Claude symlinks', () => {
    const consumer = mkdtempSync(join(tmpdir(), 'crefle-doc-consumer-'))
    const packDir = join(consumer, 'pack')
    const npmCache = join(consumer, 'npm-cache')

    try {
      mkdirSync(packDir, { recursive: true })
      writeFileSync(join(consumer, 'package.json'), '{"name":"crefle-doc-consumer","private":true}\n')

      const packed = execFileSync('npm', ['pack', '--pack-destination', packDir], {
        cwd: ROOT,
        encoding: 'utf8',
        stdio: 'pipe',
        env: { ...process.env, npm_config_cache: npmCache }
      }).trim().split('\n').at(-1)
      if (!packed) throw new Error('npm pack 이 패키지 파일명을 출력하지 않았습니다.')

      execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', join(packDir, packed)], {
        cwd: consumer,
        encoding: 'utf8',
        stdio: 'pipe',
        env: { ...process.env, npm_config_cache: npmCache }
      })

      const packageRoot = realpathSync(join(consumer, 'node_modules', '@crefle', 'doc'))
      const links = [
        join(consumer, '.agents', 'skills', 'crefle-doc'),
        join(consumer, '.claude', 'skills', 'crefle-doc')
      ]

      for (const link of links) {
        mkdirSync(dirname(link), { recursive: true })
        symlinkSync('../../node_modules/@crefle/doc/skills/crefle-doc', link, 'dir')

        const output = execFileSync('node', [join(link, 'scripts', 'resolve-root.mjs')], {
          encoding: 'utf8',
          stdio: 'pipe'
        })

        expect(output.trim()).toBe(packageRoot)
      }

      expect(existsSync(join(packageRoot, 'skills', 'crefle-doc', 'SKILL.md'))).toBe(true)
      expect(existsSync(join(packageRoot, 'templates', 'report.html'))).toBe(true)
      expect(existsSync(join(packageRoot, 'dist', 'crefle-doc', 'crefle-doc.css'))).toBe(true)
    } finally {
      rmSync(consumer, { recursive: true, force: true })
    }
  })
})
