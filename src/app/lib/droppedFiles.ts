import { isFollowFile } from '@/core'

/**
 * The files in a drop, including everything inside dropped folders. Windows' "Extract all" and
 * Safari's automatic unzip both leave a folder rather than the zip, and the export's files are
 * a few levels down inside it.
 */
export async function droppedFiles(transfer: DataTransfer): Promise<File[]> {
  const entries = [...transfer.items]
    .map((item) => item.webkitGetAsEntry?.())
    .filter((entry): entry is FileSystemEntry => !!entry)
  // Browsers without the entries API: plain files only.
  if (!entries.length) return [...transfer.files]
  return (await Promise.all(entries.map(filesIn))).flat()
}

/** The only files worth opening: a full export also holds thousands of photos and messages. */
const wanted = (name: string) => isFollowFile(name) || /\.zip$/i.test(name)

async function filesIn(entry: FileSystemEntry): Promise<File[]> {
  if (entry.isFile) {
    if (!wanted(entry.name)) return []
    const file = await new Promise<File>((resolve, reject) =>
      (entry as FileSystemFileEntry).file(resolve, reject),
    )
    return [withPath(file, entry.fullPath.replace(/^\//, ''))]
  }
  if (entry.isDirectory) {
    const children = await readAll((entry as FileSystemDirectoryEntry).createReader())
    return (await Promise.all(children.map(filesIn))).flat()
  }
  return []
}

/** A directory reader hands entries over in batches until it returns an empty one. */
async function readAll(reader: FileSystemDirectoryReader): Promise<FileSystemEntry[]> {
  const all: FileSystemEntry[] = []
  for (;;) {
    const batch = await new Promise<FileSystemEntry[]>((resolve, reject) =>
      reader.readEntries(resolve, reject),
    )
    if (!batch.length) return all
    all.push(...batch)
  }
}

/** Keeps the file's place in the folder, the way a folder picker does, so messages can name it. */
function withPath(file: File, path: string): File {
  Object.defineProperty(file, 'webkitRelativePath', { value: path })
  return file
}
