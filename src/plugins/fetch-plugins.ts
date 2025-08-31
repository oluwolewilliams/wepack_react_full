import * as esbuild from 'esbuild-wasm';
import axios from 'axios';
import localforage from 'localforage';

const fileCache = localforage.createInstance({
  name: 'fileCache',
  storeName: 'files',
});

export const fetchPlugin = (inputCode: string) => {
  return {
    name: 'fetch-plugin',
    setup(build: esbuild.PluginBuild) {
      build.onLoad({ filter: /^(index\.js)$/ }, async () => {
        return {
          loader: 'jsx',
          contents: inputCode,
          resolveDir: '/',
        };
      });

      build.onLoad({ filter: /.*/ }, async (args: any) => {
        const cachedResult = await fileCache.getItem<esbuild.OnLoadResult>(args.path);
        if (cachedResult) {
          return cachedResult;
        }
        const response = await axios.get(`https://unpkg.com/${args.path}`);
        const result: esbuild.OnLoadResult = {
          loader: 'jsx',
          contents: response.data,
          resolveDir: new URL('./', response.request.responseURL || response.config.url).pathname,
        };
        await fileCache.setItem(args.path, result);
        return result;
      });
    },
  };
};

(async () => {
  await fileCache.setItem('color', 'red');
  const color = await fileCache.getItem('color');
  console.log('color from cache:', color);
})();
