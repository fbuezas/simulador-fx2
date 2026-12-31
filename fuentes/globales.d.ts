// Lo que define la construcción y lo que ponen las aplicaciones de escritorio (Tauri) y Android
declare const __FXV__: 2 | 3;
declare const Android: any;
interface Window {
  __TAURI_INTERNALS__?: { invoke: (orden: string, datos?: any) => Promise<any> };
  Android?: any;
  FX: any;
  fxAtras: () => boolean;
  fxPuerto: any;
}
interface Navigator {
  serial?: any;
}
