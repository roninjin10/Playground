import { initialFiles } from './initialFiles'
import type { WebContainerFiles } from './WebContainerFiles'
import { STORAGE_KEY, STORAGE_VERSION } from './localStorage'

export function getInitialFiles(): WebContainerFiles {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return structuredClone(initialFiles)

  const { version, files } = JSON.parse(stored)
  if (version !== STORAGE_VERSION || !files || typeof files !== 'object') {
    throw new Error('Cannot open the saved playground files.')
  }

  // Older saves used absolute names for root files. Mount needs relative names.
  return Object.fromEntries(Object.entries<WebContainerFiles[string]>(files).map(
    ([name, entry]) => [name.replace(/^\/+/, ''), entry]
  ))
}
