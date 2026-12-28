import { Editor } from '@monaco-editor/react'
import { useTheme } from 'next-themes'
import { usePlaygroundStore } from '@/state/usePlaygroundStore'
import { WebContainer } from '@webcontainer/api'
import { useHandleCodeChange } from '@/hooks/useHandleCodeChange'

interface CodeEditorProps {
    webContainer?: WebContainer
}

const EDITOR_OPTIONS = {
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    fontSize: 15,
    fontFamily: '"JetBrains Mono", "Fira Code", monospace',
    fontLigatures: true,
    lineHeight: 1.6,
    padding: { top: 20, bottom: 20 },
    smoothScrolling: true,
    cursorSmoothCaretAnimation: 'on',
    renderLineHighlight: 'all',
    contextmenu: false,
    bracketPairColorization: { enabled: true },
    autoClosingBrackets: 'always',
    formatOnPaste: true,
    formatOnType: true,
} as const

export function CodeEditor({ webContainer }: CodeEditorProps) {
    const { theme } = useTheme()

    const selectedFile = usePlaygroundStore(({ selectedFile }) => selectedFile)

    const language = ((filename: string) => {
        if (filename.endsWith('.sol')) return 'sol'
        if (filename.endsWith('.json')) return 'json'
        return 'typescript'
    })(selectedFile?.name ?? 'loading.sol')

    const { save, edits } = useHandleCodeChange({ webContainer })
    const pending = Object.values(edits)
    const failed = pending.filter(edit => edit.failed)
    const draft = selectedFile && edits[selectedFile.name]?.file

    return (
        <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
            <div role="status" className="px-4 py-1 text-sm text-gray-600 dark:text-gray-300">
                {!webContainer ? 'Starting workspace…' : !selectedFile ? 'Choose a file to edit' :
                    pending.some(edit => !edit.failed) ? 'Saving…' : selectedFile.name}
            </div>
            {failed.map(({ file }) => (
                <p key={file.name} role="alert" className="px-4 py-1 text-sm text-red-700 dark:text-red-300">
                    Couldn’t save {file.name}. Your draft is still in the editor.{' '}
                    <button type="button" className="underline" onClick={() => save(file)}>Retry</button>
                </p>
            ))}
            <div className="flex-1 min-h-0">
                <Editor
                    defaultLanguage={language}
                    language={language}
                    path={selectedFile?.name}
                    value={draft?.content ?? selectedFile?.content ?? ''}
                    onChange={value => {
                        if (selectedFile && value !== undefined) save({ ...selectedFile, content: value })
                    }}
                    theme={theme === 'dark' ? 'vs-dark' : 'light'}
                    options={{ ...EDITOR_OPTIONS, readOnly: !webContainer || !selectedFile }}
                    height="100%"
                    loading={
                        <div className="h-full w-full flex items-center justify-center text-gray-500 dark:text-gray-400">
                            Loading editor...
                        </div>
                    }
                />
            </div>
        </div>
    )
}
