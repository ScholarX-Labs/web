"use client";

import { useCallback, useRef } from "react";

interface FlipPlayOptions {
  duration?: number;
  easing?: string;
  onComplete?: () => void;
}

interface FlipAnimationApi {
  applyInverseFromRect: (element: HTMLElement, originRect: DOMRect) => void;
  play: (element: HTMLElement, options?: FlipPlayOptions) => Promise<void>;
  playReverse: (
    element: HTMLElement,
    targetRect: DOMRect,
    options?: FlipPlayOptions,
  ) => Promise<void>;
}

const DEFAULT_TARGET_RADIUS = "28px";

export function useFlipAnimation(): FlipAnimationApi {
  const targetBorderRadiusRef = useRef<string>(DEFAULT_TARGET_RADIUS);

  const applyInverseFromRect = useCallback(
    (element: HTMLElement, originRect: DOMRect) => {
      // Clear any stale inline FLIP styles (e.g. React Strict Mode double layout effect)
      // before measuring the un-transformed target layout rect.
      element.style.transition = "none";
      element.style.transform = "";
      element.style.transformOrigin = "";
      element.style.borderRadius = "";
      element.style.opacity = "";

      const currentRect = element.getBoundingClientRect();
      if (currentRect.width <= 0 || currentRect.height <= 0) return;

      const computedRadius = getComputedStyle(element).borderRadius;
      targetBorderRadiusRef.current =
        computedRadius && computedRadius !== "0px"
          ? computedRadius
          : DEFAULT_TARGET_RADIUS;

      const dx = originRect.left - currentRect.left;
      const dy = originRect.top - currentRect.top;
      const scaleX = Math.max(originRect.width / currentRect.width, 0.2);
      const scaleY = Math.max(originRect.height / currentRect.height, 0.2);
      const compensatedRadius = Math.round(16 / scaleX);

      element.style.transformOrigin = "top left";
      element.style.transform = `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`;
      element.style.borderRadius = `${compensatedRadius}px`;
      element.style.overflow = "hidden";

      // Force style flush so the next animation frame starts from the inverse state.
      void element.offsetWidth;
    },
    [],
  );

  const play = useCallback(
    (element: HTMLElement, options: FlipPlayOptions = {}) => {
      const {
        duration = 500, // Apple fluid motion standard
        easing = "cubic-bezier(0.32, 0.72, 0, 1)", // iOS fluid ease
        onComplete,
      } = options;

      const targetRadius =
        targetBorderRadiusRef.current || DEFAULT_TARGET_RADIUS;
      const fromTransform =
        element.style.transform || "translate(0px, 0px) scale(1, 1)";
      const fromRadius = element.style.borderRadius || targetRadius;

      return new Promise<void>((resolve) => {
        let settled = false;
        const finish = (cancelAnimation: boolean) => {
          if (settled) return;
          settled = true;
          element.style.willChange = "auto";
          element.style.transform = "";
          element.style.transformOrigin = "";
          element.style.borderRadius = "";
          if (cancelAnimation) {
            animation.cancel();
          }
          onComplete?.();
          resolve();
        };

        element.style.willChange = "transform, border-radius";

        const animation = element.animate(
          [
            {
              transform: fromTransform,
              borderRadius: fromRadius,
            },
            {
              transform: "translate(0px, 0px) scale(1, 1)",
              borderRadius: targetRadius,
            },
          ],
          {
            duration,
            easing,
            fill: "forwards",
          },
        );

        animation.onfinish = () => finish(true);
        animation.oncancel = () => finish(false);
      });
    },
    [],
  );

  const playReverse = useCallback(
    (
      element: HTMLElement,
      targetRect: DOMRect,
      options: FlipPlayOptions = {},
    ): Promise<void> => {
      const {
        duration = 420,
        easing = "cubic-bezier(0.32, 0.72, 0, 1)",
        onComplete,
      } = options;

      const currentRect = element.getBoundingClientRect();
      if (currentRect.width <= 0 || currentRect.height <= 0) {
        onComplete?.();
        return Promise.resolve();
      }

      const computedRadius = getComputedStyle(element).borderRadius;
      const fromRadius =
        computedRadius && computedRadius !== "0px"
          ? computedRadius
          : targetBorderRadiusRef.current || DEFAULT_TARGET_RADIUS;

      const dx = targetRect.left - currentRect.left;
      const dy = targetRect.top - currentRect.top;
      const scaleX = Math.max(targetRect.width / currentRect.width, 0.2);
      const scaleY = Math.max(targetRect.height / currentRect.height, 0.2);
      const compensatedRadius = Math.round(16 / scaleX);

      return new Promise<void>((resolve) => {
        let settled = false;
        const finish = (cancelAnimation: boolean) => {
          if (settled) return;
          settled = true;
          element.style.willChange = "auto";
          if (cancelAnimation) {
            // Keep the sheet hidden while AnimatePresence fades the backdrop out.
            element.style.opacity = "0";
            animation.cancel();
          }
          onComplete?.();
          resolve();
        };

        element.style.willChange = "transform, border-radius";
        element.style.transformOrigin = "top left";

        const animation = element.animate(
          [
            {
              transform: "translate(0px, 0px) scale(1, 1)",
              borderRadius: fromRadius,
            },
            {
              transform: `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`,
              borderRadius: `${compensatedRadius}px`,
            },
          ],
          {
            duration,
            easing,
            fill: "forwards",
          },
        );

        animation.onfinish = () => finish(true);
        animation.oncancel = () => finish(false);
      });
    },
    [],
  );

  return { applyInverseFromRect, play, playReverse };
}
