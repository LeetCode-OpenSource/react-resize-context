import * as elementResizeDetectorMaker from 'element-resize-detector';
import { once } from 'lodash';

import { Size } from './types';

export function getSize(element: HTMLElement): Size {
  return {
    height: element.clientHeight,
    width: element.clientWidth,
  };
}

export function isHeightChanged(sizeA: Size | null, sizeB: Size | null): boolean {
  if (sizeA && sizeB) {
    return sizeA.height !== sizeB.height;
  } else {
    return true;
  }
}

export function isWidthChanged(sizeA: Size | null, sizeB: Size | null): boolean {
  if (sizeA && sizeB) {
    return sizeA.width !== sizeB.width;
  } else {
    return true;
  }
}

interface ResizeAttribute {
  original?: string;
  value: string;
}

// Keep resize-owned attributes separate from data-* props supplied by the application.
const resizeAttributes = new WeakMap<HTMLElement, Map<string, ResizeAttribute>>();

export function updateElementDataAttributes(
  element: HTMLElement,
  dataset: DOMStringMap,
): void {
  const current = element.dataset;
  const managed = resizeAttributes.get(element) || new Map<string, ResizeAttribute>();

  managed.forEach(({ original, value }, key) => {
    if (current[key] !== value) {
      // Another writer has taken over this attribute.
      managed.delete(key);
    } else if (dataset[key] === undefined) {
      if (original === undefined) {
        delete current[key];
      } else {
        current[key] = original;
      }
      managed.delete(key);
    }
  });

  Object.keys(dataset).forEach((key) => {
    const next = dataset[key];
    if (next !== undefined && current[key] !== String(next)) {
      const previous = managed.get(key);
      const original = previous ? previous.original : current[key];
      const value = String(next);
      managed.set(key, { original, value });
      current[key] = value;
    }
  });

  resizeAttributes.set(element, managed);
}

export const getResizeDetector = once(() => elementResizeDetectorMaker({ strategy: 'scroll' }));
