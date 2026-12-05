import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const WEB_STORAGE_PREFIX = '@kodorun_storage:';

// Lazily resolved on native platforms only; Expo FileSystem Paths.document throws during Web/SSR evaluation.
let nativeStorageDir: any = null;
let nativeFsModule: typeof import('expo-file-system/next') | null = null;

function getNativeFs(): typeof import('expo-file-system/next') | null {
  if (Platform.OS === 'web') return null;
  if (!nativeFsModule) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    nativeFsModule = require('expo-file-system/next');
  }
  return nativeFsModule;
}

function getNativeStorageDir(): any {
  const fsMod = getNativeFs();
  if (!fsMod) return null;
  if (!nativeStorageDir) {
    nativeStorageDir = new fsMod.Directory(fsMod.Paths.document, 'kodorun-editor');
  }
  return nativeStorageDir;
}

export interface StorageFileInfo {
  name: string;
  size: number;
}

function normalizeJsonName(name: string): string {
  return name.endsWith('.json') ? name : `${name}.json`;
}

class JsonStorage {
  private getFile(name: string): any {
    const fsMod = getNativeFs();
    const dir = getNativeStorageDir();
    if (!fsMod || !dir) return null;
    return new fsMod.File(dir, normalizeJsonName(name));
  }

  async ensureDir(): Promise<void> {
    if (Platform.OS === 'web') return;
    const dir = getNativeStorageDir();
    if (dir && !dir.exists) {
      await dir.create();
    }
  }

  async list(): Promise<StorageFileInfo[]> {
    try {
      if (Platform.OS === 'web') {
        if (typeof window === 'undefined') return [];
        const keys = await AsyncStorage.getAllKeys();
        const result: StorageFileInfo[] = [];
        for (const key of keys) {
          if (!key.startsWith(WEB_STORAGE_PREFIX)) continue;
          const raw = await AsyncStorage.getItem(key);
          result.push({
            name: key.slice(WEB_STORAGE_PREFIX.length),
            size: raw ? raw.length : 0,
          });
        }
        return result;
      }

      const fsMod = getNativeFs();
      const dir = getNativeStorageDir();
      if (!fsMod || !dir || !dir.exists) return [];

      const files: StorageFileInfo[] = [];
      const entries = dir.list();
      for (const entry of entries) {
        if (entry instanceof fsMod.File && entry.name?.endsWith('.json')) {
          files.push({
            name: entry.name,
            size: entry.size ?? 0,
          });
        }
      }
      return files;
    } catch (error) {
      console.error('Failed to list storage files:', error);
      return [];
    }
  }

  async read<T = unknown>(name: string): Promise<T | null> {
    try {
      if (Platform.OS === 'web') {
        if (typeof window === 'undefined') return null;
        const raw = await AsyncStorage.getItem(`${WEB_STORAGE_PREFIX}${normalizeJsonName(name)}`);
        return raw ? (JSON.parse(raw) as T) : null;
      }

      const file = this.getFile(name);
      if (!file || !file.exists) return null;
      const content = await file.text();
      return JSON.parse(content) as T;
    } catch (error) {
      console.error(`Failed to read ${name}:`, error);
      return null;
    }
  }

  async write<T>(name: string, data: T): Promise<boolean> {
    try {
      if (Platform.OS === 'web') {
        if (typeof window === 'undefined') return false;
        await AsyncStorage.setItem(
          `${WEB_STORAGE_PREFIX}${normalizeJsonName(name)}`,
          JSON.stringify(data, null, 2)
        );
        return true;
      }

      await this.ensureDir();
      const file = this.getFile(name);
      if (!file) return false;
      await file.write(JSON.stringify(data, null, 2));
      return true;
    } catch (error) {
      console.error(`Failed to write ${name}:`, error);
      return false;
    }
  }

  async delete(name: string): Promise<boolean> {
    try {
      if (Platform.OS === 'web') {
        if (typeof window === 'undefined') return false;
        await AsyncStorage.removeItem(`${WEB_STORAGE_PREFIX}${normalizeJsonName(name)}`);
        return true;
      }

      const file = this.getFile(name);
      if (file && file.exists) {
        await file.delete();
      }
      return true;
    } catch (error) {
      console.error(`Failed to delete ${name}:`, error);
      return false;
    }
  }

  async exists(name: string): Promise<boolean> {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined') return false;
      const val = await AsyncStorage.getItem(`${WEB_STORAGE_PREFIX}${normalizeJsonName(name)}`);
      return val !== null;
    }

    const file = this.getFile(name);
    return Boolean(file && file.exists);
  }
}

class KodoRunStorage {
  readonly jsons = new JsonStorage();
}

// Global singleton
export const kodorunStorage = new KodoRunStorage();

// Also export as part of a larger API namespace for future expansion
export const kodorunApi = {
  storage: kodorunStorage,
};
