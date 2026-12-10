import fs from "node:fs/promises";
import path from "node:path";

export async function directoryExists(directoryPath: string): Promise<boolean> {
  try {
    const stats = await fs.stat(directoryPath);

    return stats.isDirectory();
  } catch {
    return false;
  }
}

export async function copyDirectory(
  source: string,
  destination: string
): Promise<void> {
  await fs.cp(source, destination, {
    recursive: true,
  });
}

function isBinary(buffer: Buffer): boolean {
  // Same heuristic Git uses: a NUL byte in the first 8 KB means binary
  const sampleLength = Math.min(buffer.length, 8000);

  for (let i = 0; i < sampleLength; i++) {
    if (buffer[i] === 0) {
      return true;
    }
  }

  return false;
}

export async function replaceInFile(
  filePath: string,
  search: string,
  replacement: string
): Promise<void> {
  const buffer = await fs.readFile(filePath);

  if (isBinary(buffer)) {
    return;
  }

  const content = buffer.toString("utf8");

  if (!content.includes(search)) {
    return;
  }

  const updatedContent = content.replaceAll(search, replacement);

  await fs.writeFile(filePath, updatedContent, "utf8");
}

export async function replaceInDirectory(
  directoryPath: string,
  search: string,
  replacement: string
): Promise<void> {
  const entries = await fs.readdir(directoryPath, {
    withFileTypes: true,
  });

  for (const entry of entries) {
    const entryPath = path.join(directoryPath, entry.name);

    if (entry.isDirectory()) {
      await replaceInDirectory(entryPath, search, replacement);
    } else {
      await replaceInFile(entryPath, search, replacement);
    }
  }
}

export async function renameGitignore(projectPath: string): Promise<void> {
  const source = path.join(projectPath, "gitignore");
  const destination = path.join(projectPath, ".gitignore");

  try {
    await fs.rename(source, destination);
  } catch (error) {
    // Template has no gitignore: nothing to do
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }
}

export async function removeDirectory(directoryPath: string): Promise<void> {
  await fs.rm(directoryPath, {
    recursive: true,
    force: true,
  });
}

export async function listDirectory(directoryPath: string): Promise<string[]> {
  return fs.readdir(directoryPath);
}

// Deletes everything inside directoryPath except the names in `keep`.
// Used to undo a failed scaffold into the current folder without deleting the folder itself.
export async function removeEntriesExcept(
  directoryPath: string,
  keep: string[]
): Promise<void> {
  const entries = await fs.readdir(directoryPath);

  for (const entry of entries) {
    if (!keep.includes(entry)) {
      await fs.rm(path.join(directoryPath, entry), {
        recursive: true,
        force: true,
      });
    }
  }
}
