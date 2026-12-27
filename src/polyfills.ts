/**
 * Lightweight polyfills for newer JavaScript built-ins (ES2023–ES2026) that older
 * Android Chrome, Samsung Internet, and Android WebView versions may lack.
 * Imported first in main.tsx before PDF.js and other libraries initialize.
 */

interface Uint8ArrayWithHex {
  toHex?: () => string;
  toBase64?: () => string;
}

const u8Proto = Uint8Array.prototype as unknown as Uint8ArrayWithHex;

if (typeof u8Proto.toHex !== 'function') {
  const HEX = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));
  Object.defineProperty(Uint8Array.prototype, 'toHex', {
    value: function toHex(this: Uint8Array): string {
      let out = '';
      for (let i = 0; i < this.length; i++) {
        out += HEX[this[i]];
      }
      return out;
    },
    writable: true,
    configurable: true,
  });
}

if (typeof u8Proto.toBase64 !== 'function') {
  Object.defineProperty(Uint8Array.prototype, 'toBase64', {
    value: function toBase64(this: Uint8Array): string {
      const chunks: string[] = [];
      const chunkSize = 0x8000;
      for (let i = 0; i < this.length; i += chunkSize) {
        chunks.push(String.fromCharCode(...this.subarray(i, i + chunkSize)));
      }
      return btoa(chunks.join(''));
    },
    writable: true,
    configurable: true,
  });
}

interface Uint8ArrayStaticWithFromBase64 {
  fromBase64?: (str: string) => Uint8Array;
}

const u8Ctor = Uint8Array as unknown as Uint8ArrayStaticWithFromBase64;
if (typeof u8Ctor.fromBase64 !== 'function') {
  Object.defineProperty(Uint8Array, 'fromBase64', {
    value: function fromBase64(base64: string): Uint8Array {
      const bin = atob(base64.replace(/\s+/g, ''));
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        out[i] = bin.charCodeAt(i);
      }
      return out;
    },
    writable: true,
    configurable: true,
  });
}

interface PromiseStaticWithResolvers {
  withResolvers?: <T>() => {
    promise: Promise<T>;
    resolve: (value: T | PromiseLike<T>) => void;
    reject: (reason?: unknown) => void;
  };
}

const promiseCtor = Promise as unknown as PromiseStaticWithResolvers;
if (typeof promiseCtor.withResolvers !== 'function') {
  Object.defineProperty(Promise, 'withResolvers', {
    value: function withResolvers<T>() {
      let resolve!: (value: T | PromiseLike<T>) => void;
      let reject!: (reason?: unknown) => void;
      const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    },
    writable: true,
    configurable: true,
  });
}

interface MapWithGetOrInsert<K, V> {
  getOrInsert?: (key: K, defaultValue: V) => V;
  getOrInsertComputed?: (key: K, callbackFn: (key: K) => V) => V;
}

const mapProto = Map.prototype as unknown as MapWithGetOrInsert<unknown, unknown>;
if (typeof mapProto.getOrInsert !== 'function') {
  Object.defineProperty(Map.prototype, 'getOrInsert', {
    value: function getOrInsert<K, V>(this: Map<K, V>, key: K, defaultValue: V): V {
      if (this.has(key)) return this.get(key) as V;
      this.set(key, defaultValue);
      return defaultValue;
    },
    writable: true,
    configurable: true,
  });
}

if (typeof mapProto.getOrInsertComputed !== 'function') {
  Object.defineProperty(Map.prototype, 'getOrInsertComputed', {
    value: function getOrInsertComputed<K, V>(
      this: Map<K, V>,
      key: K,
      callbackFn: (key: K) => V
    ): V {
      if (this.has(key)) return this.get(key) as V;
      const val = callbackFn(key);
      this.set(key, val);
      return val;
    },
    writable: true,
    configurable: true,
  });
}

export {};
