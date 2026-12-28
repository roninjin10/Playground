import { useRef, useState } from 'react'
import { useQueryClient } from 'react-query'
import { usePlaygroundStore } from '@/state/usePlaygroundStore'
import type { FileNode } from '@/web-container/getAllFiles'
import type { WebContainer } from '@webcontainer/api'
import { updateTree, writeFile } from '@/web-container/saveFilesToStorage'

interface Edit {
  file: FileNode
  failed: boolean
}

export function useHandleCodeChange({ webContainer }: { webContainer?: WebContainer }) {
  const client = useQueryClient()
  const queue = useRef(Promise.resolve())
  const [edits, setEdits] = useState<Record<string, Edit>>({})

  function save(file: FileNode) {
    if (!webContainer) return
    const container = webContainer
    const { name } = file
    setEdits(current => ({ ...current, [name]: { file, failed: false } }))

    // Capture the path at edit time. A slow write must never overwrite a later edit.
    queue.current = queue.current.then(async () => {
      try {
        await writeFile(container, file)
        // A folder may have been expanded while the write was pending.
        const refreshing = client.isFetching(['loadedFiles']) > 0
        if (refreshing) await client.cancelQueries(['loadedFiles'])
        client.setQueriesData<FileNode[]>(['loadedFiles'], (tree = []) => updateTree(tree, file))
        if (refreshing) await client.invalidateQueries(['loadedFiles'])
        const { selectedFile, setSelectedFile } = usePlaygroundStore.getState()
        if (selectedFile?.name === name) setSelectedFile(file)
        setEdits(current => {
          if (current[name]?.file !== file) return current
          const next = { ...current }
          delete next[name]
          return next
        })
      } catch {
        setEdits(current => current[name]?.file === file
          ? { ...current, [name]: { file, failed: true } }
          : current)
      }
    })
  }

  return { save, edits }
}
