import { usePlaygroundStore } from '@/state/usePlaygroundStore'
import { convertFromWebContainerFormat } from '@/web-container/convertFromWebContainerFormat'
import { getAllFiles } from '@/web-container/getAllFiles'
import { getInitialFiles } from '@/web-container/getInitialFiles'
import type { WebContainer } from '@webcontainer/api'
import { useQuery } from 'react-query'

export const useFileTree = ({ webContainer }: { webContainer?: WebContainer }) => {
  const expanded = usePlaygroundStore(state => state.expandedFolders)

  return useQuery(
    ['loadedFiles', Boolean(webContainer), [...expanded].sort()],
    async () => webContainer
      ? getAllFiles(webContainer, expanded)
      : convertFromWebContainerFormat(getInitialFiles()),
    {
      keepPreviousData: true,
      onSuccess(files) {
        const { selectedFile, setSelectedFile } = usePlaygroundStore.getState()
        if (!selectedFile) setSelectedFile(files.find(file => file.type === 'file') ?? null)
      },
    }
  )
}
