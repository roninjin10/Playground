import { usePlaygroundStore } from '@/state/usePlaygroundStore'
import { createFile } from '@/web-container/saveFilesToStorage'
import type { WebContainer } from '@webcontainer/api'
import { useMutation, useQueryClient } from 'react-query'

export function useNewFileMutation({ webContainer }: { webContainer?: WebContainer }) {
  const queryClient = useQueryClient()
  return useMutation(
    async (name: string) => {
      if (!webContainer) throw new Error('Wait for the workspace to start.')
      return createFile(webContainer, name)
    },
    {
      onSuccess: file => {
        const { setSelectedFile, toggleFolder } = usePlaygroundStore.getState()
        setSelectedFile(file)
        const parts = file.name.split('/')
        for (let i = 1; i < parts.length; i++) {
          const folder = parts.slice(0, i).join('/')
          if (!usePlaygroundStore.getState().expandedFolders.has(folder)) toggleFolder(folder)
        }
      },
      onSettled: () => queryClient.invalidateQueries(['loadedFiles']),
    }
  )
}
