import { Config, defineConfig } from '@snowcss/internal'
import { describe, expect, it } from 'vitest'
import { MarkupKind } from 'vscode-languageserver'
import { TextDocument } from 'vscode-languageserver-textdocument'

import { handleCompletion } from './completion'

describe('handleCompletion', () => {
  it('formats color token documentation as Markdown', async () => {
    const userConfig = await defineConfig({
      tokens: {
        color: {
          amber: {
            50: 'oklch(0.950 0.036 70.1)',
          },
        },
      },
    })
    const config = Config.create(userConfig, '/mock/path')
    const text = 'a { color: --token(""); }'
    const document = TextDocument.create('file:///test.css', 'css', 0, text)
    const offset = text.indexOf('""') + 1

    const result = handleCompletion(
      {
        textDocument: { uri: document.uri },
        position: document.positionAt(offset),
      },
      document,
      config,
    )

    const item = result.items.find((entry) => entry.label === 'color.amber.50')

    expect(item?.documentation).toEqual({
      kind: MarkupKind.Markdown,
      value: '```css\n:root {\n  --color-amber-50: oklch(0.950 0.036 70.1);\n}\n```',
    })
  })
})
