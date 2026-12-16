import type { OopsOverlay } from './mascot-core.js';
/**
 * Puts an image over the canvas, at the canvas's own position and size, hidden until shown.
 * The image sits next to the canvas in the DOM and is positioned absolutely against the same
 * offset parent, so no wrapper element is needed.
 */
export declare function createOopsOverlay(canvas: HTMLCanvasElement, src: string): OopsOverlay;
