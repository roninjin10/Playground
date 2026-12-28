import type { WebContainer } from '@webcontainer/api'

export interface FileNode {
  name: string
  type: 'file' | 'folder'
  content: string
  children?: FileNode[]
}

export async function getAllFiles(container: WebContainer, expanded: Set<string>, dir = ''): Promise<FileNode[]> {
  const entries = await container.fs.readdir(dir || '.', { withFileTypes: true })
  return Promise.all(entries.map(async (entry): Promise<FileNode> => {
    const name = dir ? `${dir}/${entry.name}` : entry.name
    if (entry.isDirectory()) {
      const children = expanded.has(name) ? await getAllFiles(container, expanded, name) : []
      return { name, type: 'folder', content: '', children }
    }
    const content = await container.fs.readFile(name, 'utf-8')
    return { name, type: 'file', content }
  }))
}
