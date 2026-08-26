// Images under assets/ are inlined as data URLs by esbuild (--loader:.webp=dataurl),
// since the sandboxed panel can't load files from the add-on directory.
declare module '*.webp' {
  const dataUrl: string;
  export default dataUrl;
}
