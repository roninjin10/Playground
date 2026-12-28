import type { WebContainer } from '@webcontainer/api'
import type { FileNode } from './getAllFiles'
import { getInitialFiles } from './getInitialFiles'
import { STORAGE_KEY, STORAGE_VERSION } from './localStorage'

// Update only the edited path. A collapsed folder is not an empty directory.
function saveFileToStorage({ name, content }: FileNode) {
  const files = getInitialFiles()
  const path = name.split('/')
  const filename = path.pop()!
  let directory = files
  for (const part of path) {
    if (!Object.hasOwn(directory, part)) directory[part] = { directory: {} }
    const entry = directory[part]
    if (!('directory' in entry)) throw new Error('A file blocks this folder.')
    directory = entry.directory
  }
  directory[filename] = { file: { contents: content } }
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: STORAGE_VERSION, files }))
}

export async function writeFile(container: WebContainer, file: FileNode) {
  await container.fs.writeFile(file.name, file.content)
  saveFileToStorage(file)
}

export async function createFile(container: WebContainer, input: string): Promise<FileNode> {
  const name = input.trim().replace(/^\/+/, '')
  const path = name.split('/')
  if (path.some(part => !part || part === '.' || part === '..' || part === '__proto__' || part.includes('\\'))) {
    throw new Error('Enter a file name or a path inside an existing folder.')
  }
  const filename = path.pop()!
  const siblings = await container.fs.readdir(path.join('/') || '.')
  if (siblings.includes(filename)) {
    throw new Error(`${name} already exists. Choose a different name.`)
  }
  const file = { name, type: 'file' as const, content: `// New file: ${name}\n` }
  await container.fs.writeFile(name, file.content)
  try {
    saveFileToStorage(file)
  } catch {
    throw new Error(`${name} was created in this session only. Open it and edit to retry saving.`)
  }
  return file
}

export function updateTree(files: FileNode[], saved: FileNode): FileNode[] {
  return files.map(file => {
    if (file.name === saved.name) return saved
    if (file.children && saved.name.startsWith(file.name + '/')) {
      return { ...file, children: updateTree(file.children, saved) }
    }
    return file
  })
}
