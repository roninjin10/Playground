import assert from 'node:assert/strict'
import test from 'node:test'
import { getAllFiles } from '../app/web-container/getAllFiles.ts'
import { getInitialFiles } from '../app/web-container/getInitialFiles.ts'
import { convertFromWebContainerFormat } from '../app/web-container/convertFromWebContainerFormat.ts'
import { createFile, writeFile, updateTree } from '../app/web-container/saveFilesToStorage.ts'

function workspace() {
  const saved = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => saved.get(key),
      setItem: (key, value) => saved.set(key, value),
    },
  })
  const contents = new Map([['main.ts', 'original'], ['src/main.ts', 'nested']])
  const fs = {
    async readdir(dir, options) {
      const names = dir === '.' ? ['src', 'main.ts'] : ['main.ts']
      return options?.withFileTypes ? names.map(name => ({ name, isDirectory: () => name === 'src' })) : names
    },
    async readFile(path) { return contents.get(path) },
    async writeFile(path, value) { contents.set(path, value) },
  }
  return { fs, contents }
}

test('expanded folders, later selection and reload use the saved nested path', async () => {
  const container = workspace()
  const collapsed = await getAllFiles(container, new Set())
  assert.deepEqual(collapsed[0].children, [])
  const tree = await getAllFiles(container, new Set(['src']))
  const edit = { ...tree[0].children[0], content: 'changed' }
  await writeFile(container, edit)
  assert.equal(container.contents.get('src/main.ts'), 'changed')
  assert.equal(updateTree(tree, edit)[0].children[0].content, 'changed')
  await writeFile(container, { ...tree[1], content: '' })
  const reloaded = convertFromWebContainerFormat(getInitialFiles())
  assert.deepEqual(reloaded.find(f => f.name === 'src').children[0], edit)
  assert.equal(reloaded.find(f => f.name === 'main.ts').content, '')
})

test('duplicate paths never write or replace saved data', async () => {
  const container = workspace()
  await writeFile(container, { name: 'main.ts', content: 'keep this', type: 'file' })
  const before = getInitialFiles()
  container.fs.writeFile = () => assert.fail('unexpected write')
  for (const name of ['main.ts', '/main.ts', ' src/main.ts ', 'src']) {
    await assert.rejects(createFile(container, name), /already exists/)
  }
  await assert.rejects(createFile(container, '../main.ts'), /existing folder/)
  assert.equal(container.contents.get('main.ts'), 'keep this')
  assert.deepEqual(getInitialFiles(), before)
})

test('new files survive reload and a rejected edit can be retried', async () => {
  const container = workspace()
  const file = await createFile(container, 'draft.ts')
  const edit = { ...file, content: 'retry me' }
  const write = container.fs.writeFile
  container.fs.writeFile = async () => { throw new Error('busy') }
  await assert.rejects(writeFile(container, edit), /busy/)
  assert.equal(getInitialFiles()['draft.ts'].file.contents, file.content)
  container.fs.writeFile = write
  await writeFile(container, edit)
  assert.equal(getInitialFiles()['draft.ts'].file.contents, edit.content)
  localStorage.setItem = () => { throw new Error('quota') }
  await assert.rejects(writeFile(container, edit), /quota/)
})
