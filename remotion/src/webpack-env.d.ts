/**
 * Webpack's `require.context` is available inside the Remotion bundle (webpack 5)
 * but is not part of the Node typings. Declare the minimal shape we use so
 * Root.tsx can discover ticker snapshots without a hard-coded date list (B-20).
 */
declare namespace NodeJS {
  interface Require {
    context(
      directory: string,
      useSubdirectories?: boolean,
      regExp?: RegExp,
    ): ((key: string) => unknown) & { keys: () => string[] };
  }
}
