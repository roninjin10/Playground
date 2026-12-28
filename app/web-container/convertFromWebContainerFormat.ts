import type { FileNode } from './getAllFiles'
import type { WebContainerFiles } from './WebContainerFiles'

export function convertFromWebContainerFormat(files: WebContainerFiles, prefix = ''): FileNode[] {
  return Object.entries(files).map(([key, data]) => {
    const name = prefix + key
    if ('directory' in data) {
      return { name, type: 'folder', content: '', children: convertFromWebContainerFormat(data.directory, name + '/') }
    }
    return { name, type: 'file', content: data.file.contents }
  })
}
