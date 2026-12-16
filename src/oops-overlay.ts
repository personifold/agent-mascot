import type { OopsOverlay } from './mascot-core.js';

/**
 * Puts an image over the canvas, at the canvas's own position and size, hidden until shown.
 * The image sits next to the canvas in the DOM and is positioned absolutely against the same
 * offset parent, so no wrapper element is needed.
 */
export function createOopsOverlay(canvas: HTMLCanvasElement, src: string): OopsOverlay {
  const img = canvas.ownerDocument.createElement('img');
  img.src = src;
  img.alt = '';
  img.setAttribute('aria-hidden', 'true');
  img.className = 'agent-mascot-oops';
  img.draggable = false;
  const style = img.style;
  style.position = 'absolute';
  style.pointerEvents = 'none';
  style.objectFit = 'contain';
  style.zIndex = '1';
  style.display = 'none';
  canvas.insertAdjacentElement('afterend', img);

  return {
    show(): void {
      style.left = `${canvas.offsetLeft}px`;
      style.top = `${canvas.offsetTop}px`;
      style.width = `${canvas.offsetWidth}px`;
      style.height = `${canvas.offsetHeight}px`;
      style.display = 'block';
    },
    hide(): void {
      style.display = 'none';
    },
    destroy(): void {
      img.remove();
    },
  };
}
