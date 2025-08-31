import * as esbuild from 'esbuild-wasm';
import localForage from 'localforage';
import { useState } from 'react';

const fileCache = localForage.createInstance({
  name: 'fileCache',
  storeName: 'files',
});

(async () => {
  await fileCache.setItem('color', 'red');
  const color = await fileCache.getItem('color');
  console.log('color from cache:', color);
})();

export const unpkgPathPlugin = (): esbuild.Plugin => {
  return {
    name: 'unpkg-path-plugin',
    setup(build: esbuild.PluginBuild) {
      build.onResolve({ filter: /.*/ }, async (args: any) => {
        console.log('onResolve:', args);
        if (args.path === 'index.js') {
          return { path: args.path, namespace: 'entry' };
        }
        return {
          path: `https://unpkg.com/${args.path}`,
          namespace: 'a',
        };
      });

      build.onLoad({ filter: /.*/ }, async (args: any) => {
        console.log('onLoad:', args);
        if (args.namespace === 'entry') {
          return {
            loader: 'jsx',
            contents: `
              import React, { useState } from 'react';
              const App = () => {
                const [count, setCount] = useState(0);
                return <div onClick={() => setCount(count+1)}>Count: {count}</div>;
              };
              export default App;
            `,
          };
        }
        return {
          loader: 'jsx',
          contents: `export default "dummy data";`,
          resolveDir: new URL('./', 'https://unpkg.com/').pathname,
        };
      });
    },
  };
};
