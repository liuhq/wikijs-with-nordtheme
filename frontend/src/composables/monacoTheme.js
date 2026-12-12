import { computed, watch } from 'vue'
import { editor } from 'monaco-editor'
import { useDark } from './dark'

const light = {
  background: '#eceff4',
  foreground: '#2e3440',
  gutter: '#e5e9f0',
  selection: '#d8dee9',
  comment: '#4c566a',
  invalid: '#9f414d',
  keyword: '#4c698b',
  string: '#4d693b',
  number: '#785472',
  title: '#345b78',
  type: '#3f6d6c',
  meta: '#795529'
}

const dark = {
  background: '#2e3440',
  foreground: '#eceff4',
  gutter: '#3b4252',
  selection: '#434c5e',
  comment: '#afbace',
  invalid: '#dc9fa7',
  keyword: '#81a1c1',
  string: '#a3be8c',
  number: '#b48ead',
  title: '#88c0d0',
  type: '#8fbcbb',
  meta: '#ebcb8b'
}

function defineTheme(name, base, palette) {
  const {
    background,
    foreground,
    gutter,
    selection,
    comment,
    invalid,
    keyword,
    string,
    number,
    title,
    type,
    meta
  } = palette
  editor.defineTheme(name, {
    base,
    inherit: false,
    rules: [
      { token: 'invalid', foreground: invalid.slice(1) },
      { token: 'emphasis', fontStyle: 'italic' },
      { token: 'strong', fontStyle: 'bold' },
      { token: 'comment', foreground: comment.slice(1) },
      { token: 'keyword', foreground: keyword.slice(1) },
      { token: 'keyword.heading', foreground: title.slice(1), fontStyle: 'bold' },
      { token: 'link.text', foreground: title.slice(1) },
      { token: 'block.name', foreground: type.slice(1) },
      { token: 'string', foreground: string.slice(1) },
      { token: 'string.escape', foreground: meta.slice(1) },
      { token: 'number', foreground: number.slice(1) },
      { token: 'constant', foreground: number.slice(1) },
      { token: 'operator', foreground: keyword.slice(1) },
      { token: 'variable', foreground: foreground.slice(1) },
      { token: 'type', foreground: type.slice(1) },
      { token: 'function', foreground: title.slice(1) },
      { token: 'tag', foreground: keyword.slice(1) },
      { token: 'meta', foreground: meta.slice(1) },
      { token: 'metatag', foreground: meta.slice(1) },
      { token: 'annotation', foreground: meta.slice(1) },
      { token: 'string.key.json', foreground: title.slice(1) },
      { token: 'attribute.name', foreground: foreground.slice(1) },
      { token: 'attribute.value', foreground: string.slice(1) },
      { token: 'regexp', foreground: meta.slice(1) }
    ],
    colors: {
      'editor.background': background,
      'editor.foreground': foreground,
      'editor.lineHighlightBackground': gutter,
      'editor.selectionBackground': selection,
      'editor.inactiveSelectionBackground': selection,
      'editorCursor.foreground': foreground,
      'editorGutter.background': gutter,
      'editorLineNumber.foreground': comment,
      'editorLineNumber.activeForeground': foreground,
      'editorWidget.background': gutter,
      'editorSuggestWidget.selectedBackground': selection,
      'editorHoverWidget.background': gutter,
      'diffEditor.insertedLineBackground': '#a3be8c38',
      'diffEditor.insertedTextBackground': '#a3be8c55',
      'diffEditor.removedLineBackground': '#bf616a30',
      'diffEditor.removedTextBackground': '#bf616a48'
    }
  })
}

let registered = false

/** Monaco shares colors across source and diff editors in the same document. */
export function useMonacoTheme() {
  if (!registered) {
    defineTheme('nord-light', 'vs', light)
    defineTheme('nord', 'vs-dark', dark)
    registered = true
  }

  const appearance = useDark()
  const theme = computed(() => (appearance.isActive ? 'nord' : 'nord-light'))
  watch(theme, (name) => editor.setTheme(name))
  return theme
}
