import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

const source = readFileSync(
  new URL('../src/components/game/imageLoader.ts', import.meta.url),
  'utf8',
);
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
}).outputText;

function loadImageModule(mediaEnabled, failingPaths = new Set()) {
  const allocations = [];
  const sources = [];
  const canvases = [];

  class FakeImage {
    constructor() {
      this.width = 1;
      this.height = 1;
      this.naturalWidth = 1;
      this.naturalHeight = 1;
      this.onload = null;
      this.onerror = null;
      allocations.push(this);
    }

    set src(value) {
      this.source = value;
      sources.push(value);
      queueMicrotask(() => {
        if (failingPaths.has(value)) {
          this.onerror?.(new Error(`Image could not load: ${value}`));
        } else {
          this.onload?.();
        }
      });
    }

    get src() {
      return this.source;
    }
  }

  const document = {
    createElement(tag) {
      assert.equal(tag, 'canvas');
      const imageData = { data: new Uint8ClampedArray([255, 0, 0, 255]) };
      const canvas = {
        imageData,
        drawnImage: null,
        writtenImageData: null,
        getContext(kind) {
          assert.equal(kind, '2d');
          return {
            drawImage(image) { canvas.drawnImage = image; },
            getImageData() { return imageData; },
            putImageData(value) { canvas.writtenImageData = value; },
          };
        },
        toDataURL() { return 'data:image/png;base64,ZmlsdGVyZWQ='; },
      };
      canvases.push(canvas);
      return canvas;
    },
  };

  const exports = {};
  const context = vm.createContext({
    exports,
    module: { exports },
    Image: FakeImage,
    document,
    console: { log() {}, debug() {}, error() {} },
    require(name) {
      assert.equal(name, '@/lib/mediaMode', 'unexpected image loader dependency');
      return { MEDIA_ENABLED: mediaEnabled };
    },
  });
  vm.runInContext(compiled, context, { filename: 'imageLoader.ts' });
  return { loader: exports, allocations, sources, canvases };
}

test('media-free mode performs no image work for ordinary or filtered sprite loads', async () => {
  const { loader, allocations, sources, canvases } = loadImageModule(false);
  let notifications = 0;
  const unsubscribe = loader.onImageLoaded(() => { notifications += 1; });

  const loaded = await Promise.all([
    loader.loadImage('/sprites/buildings.png'),
    loader.loadSpriteImage('/sprites/buildings.png'),
    loader.loadSpriteImage('/sprites/buildings.png', false),
  ]);
  assert.deepEqual(loaded, [undefined, undefined, undefined]);
  assert.equal(allocations.length, 0);
  assert.equal(sources.length, 0);
  assert.equal(canvases.length, 0);
  assert.equal(notifications, 0);
  assert.equal(loader.isImageCached('/sprites/buildings.png'), false);
  assert.equal(loader.isImageCached('/sprites/buildings.png', true), false);
  assert.equal(loader.getCachedImage('/sprites/buildings.png'), undefined);
  assert.equal(loader.getCachedImage('/sprites/buildings.png', true), undefined);
  unsubscribe();
});

test('enabled media reuses loaded and filtered images without repeating load notifications', async () => {
  const { loader, allocations, sources, canvases } = loadImageModule(true);
  let notifications = 0;
  const unsubscribe = loader.onImageLoaded(() => { notifications += 1; });
  const path = '/sprites/buildings.png';

  const original = await loader.loadImage(path);
  assert.equal(original.width, 1);
  assert.equal(original.src, '/sprites/buildings.webp');
  assert.equal(notifications, 1);
  assert.equal(loader.isImageCached(path), true);
  assert.equal(await loader.loadImage(path), original);
  assert.equal(await loader.loadSpriteImage(path, false), original);
  assert.equal(loader.getCachedImage(path), original);
  assert.equal(allocations.length, 2, 'only format detection and the original image should load');
  assert.equal(sources.filter(value => value.startsWith('/sprites/')).length, 1);

  const filtered = await loader.loadSpriteImage(path);
  assert.notEqual(filtered, original);
  assert.equal(await loader.loadSpriteImage(path), filtered);
  assert.equal(loader.getCachedImage(path, true), filtered);
  assert.equal(loader.isImageCached(path, true), true);
  assert.equal(canvases.length, 1);
  assert.equal(canvases[0].drawnImage, original);
  assert.equal(canvases[0].writtenImageData.data[3], 0);
  assert.equal(allocations.length, 3, 'the cached filtered sprite should be reused');
  assert.equal(notifications, 1, 'cache hits and filtering must not repeat the original load event');

  unsubscribe();
  await loader.loadImage('/sprites/another.jpg');
  assert.equal(notifications, 1, 'unsubscribed observers must remain silent');
  loader.clearImageCache();
  assert.equal(loader.isImageCached(path), false);
  assert.equal(loader.isImageCached(path, true), false);
});

test('enabled media propagates genuine failures after format fallback and leaves no cached image', async () => {
  const path = '/sprites/missing.png';
  const { loader, sources } = loadImageModule(true, new Set([
    '/sprites/missing.webp',
    path,
  ]));
  let notifications = 0;
  loader.onImageLoaded(() => { notifications += 1; });

  await assert.rejects(loader.loadImage(path), /Image could not load: \/sprites\/missing\.png/);
  await assert.rejects(loader.loadSpriteImage(path), /Image could not load: \/sprites\/missing\.png/);
  assert.equal(sources.filter(value => value === '/sprites/missing.webp').length, 2);
  assert.equal(sources.filter(value => value === path).length, 2);
  assert.equal(notifications, 0);
  assert.equal(loader.isImageCached(path), false);
  assert.equal(loader.isImageCached(path, true), false);
  assert.equal(loader.getCachedImage(path), undefined);
});
