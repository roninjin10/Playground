export interface WebContainerFiles {
  [name: string]: { file: { contents: string } } | { directory: WebContainerFiles }
}
