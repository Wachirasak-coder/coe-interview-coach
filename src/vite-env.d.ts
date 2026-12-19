/// <reference types="vite/client" />

declare module '*.csv?raw' {
  const content: string
  export default content
}

declare module 'pdfjs-dist/build/pdf.worker.mjs?worker' {
  const WorkerFactory: new () => Worker
  export default WorkerFactory
}
