declare module 'pdfjs-dist/build/pdf.mjs' {
  export interface PDFDocumentProxy {
    numPages: number;
    promise: Promise<PDFDocumentProxy>;
    getPage(pageNum: number): Promise<PDFPageProxy>;
  }

  export interface PDFPageProxy {
    getView(): {
      viewport: { scale: number; rotation: number };
    };
    getTextContent(): Promise<PDFTextContent>;
    annotate(): PDFPageAnnots;
  }

  export interface PDFTextContent {
    items: Array<{
      str: string;
      [key: string]: any;
    }>;
  }

  export interface PDFPageAnnots {}

  export interface PDFNode {
    num: number;
    type: string;
    getAnnotations(): Promise<any[]>;
  }

  export interface PDFCursorOptions {
    container?: HTMLDivElement;
    workerSrc?: string;
  }

  export const GlobalWorkerOptions: {
    workerSrc: string;
  };

  export function getDocument(params: any): PDFDocumentProxy;
  export function getDocument(url: string, range?: any, params?: any): PDFDocumentProxy;
  export function getDocument(data: ArrayBuffer | Uint8Array, params?: any): PDFDocumentProxy;
}

declare module 'pdfjs-dist/build/pdf.worker.mjs' {
  export {};
}