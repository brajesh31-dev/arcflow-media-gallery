/** Browser-native gallery contracts for Arcflow 1.1.0. */
export interface ArcflowItem {
  id?: string;
  title?: string;
  alt?: string;
  src: string;
  type?: 'image' | 'video';
  poster?: string;
  category?: string;
  detail?: string;
  href?: string;
}
export interface ArcflowChangeDetail {
  index: number;
  item: ArcflowItem;
  source: string;
}
export interface ArcflowGalleryElement extends HTMLElement {
  items: ArcflowItem[];
  selectedIndex: number;
  playIntro(): void;
  open(index?: number, opener?: HTMLElement): void;
  loadItems(url: string | URL, options?: { signal?: AbortSignal }): Promise<ArcflowItem[]>;
  addEventListener(type: 'arcflowchange', listener: (event: CustomEvent<ArcflowChangeDetail>) => void, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
}
export type ArcflowMount = (host: HTMLElement, items: ArcflowItem[]) => { destroy(): void; setActive?(active: boolean): void } | (() => void) | void;
declare global {
  interface HTMLElementTagNameMap {
    'arcflow-gallery': ArcflowGalleryElement;
  }
}
