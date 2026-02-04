// ============================================
// GSAP ANIMATION UTILITIES
// ============================================

'use client';

import { useEffect, RefObject } from 'react';
import { gsap } from 'gsap';

/**
 * Fade in animation on mount
 */
export function useFadeIn(
  ref: RefObject<HTMLElement>,
  options: {
    delay?: number;
    duration?: number;
    y?: number;
  } = {}
) {
  useEffect(() => {
    const { delay = 0, duration = 0.8, y = 20 } = options;
    
    if (ref.current) {
      gsap.fromTo(
        ref.current,
        {
          opacity: 0,
          y,
        },
        {
          opacity: 1,
          y: 0,
          duration,
          delay,
          ease: 'power3.out',
        }
      );
    }
  }, [ref, options.delay, options.duration, options.y]);
}

/**
 * Slide in animation from left/right
 */
export function useSlideIn(
  ref: RefObject<HTMLElement>,
  options: {
    delay?: number;
    duration?: number;
    x?: number;
  } = {}
) {
  useEffect(() => {
    const { delay = 0, duration = 0.8, x = -50 } = options;
    
    if (ref.current) {
      gsap.fromTo(
        ref.current,
        {
          opacity: 0,
          x,
        },
        {
          opacity: 1,
          x: 0,
          duration,
          delay,
          ease: 'power3.out',
        }
      );
    }
  }, [ref, options.delay, options.duration, options.x]);
}

/**
 * Scale in animation
 */
export function useScaleIn(
  ref: RefObject<HTMLElement>,
  options: {
    delay?: number;
    duration?: number;
    scale?: number;
  } = {}
) {
  useEffect(() => {
    const { delay = 0, duration = 0.6, scale = 0.9 } = options;
    
    if (ref.current) {
      gsap.fromTo(
        ref.current,
        {
          opacity: 0,
          scale,
        },
        {
          opacity: 1,
          scale: 1,
          duration,
          delay,
          ease: 'back.out(1.7)',
        }
      );
    }
  }, [ref, options.delay, options.duration, options.scale]);
}

/**
 * Stagger children animation
 */
export function useStaggerChildren(
  containerRef: RefObject<HTMLElement | null>,
  options: {
    delay?: number;
    stagger?: number;
    childSelector?: string;
  } = {}
) {
  useEffect(() => {
    const { delay = 0, stagger = 0.1, childSelector = '> *' } = options;
    
    if (containerRef.current) {
      const children = containerRef.current.querySelectorAll(childSelector);
      
      gsap.fromTo(
        children,
        {
          opacity: 0,
          y: 20,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          delay,
          stagger,
          ease: 'power3.out',
        }
      );
    }
  }, [containerRef, options.delay, options.stagger, options.childSelector]);
}

/**
 * Text reveal animation
 */
export function useTextReveal(
  ref: RefObject<HTMLElement>,
  options: {
    delay?: number;
  } = {}
) {
  useEffect(() => {
    const { delay = 0 } = options;
    
    if (ref.current) {
      const text = ref.current.textContent || '';
      ref.current.innerHTML = '';
      
      const chars = text.split('').map(char => {
        const span = document.createElement('span');
        span.textContent = char === ' ' ? '\u00A0' : char;
        span.style.display = 'inline-block';
        span.style.opacity = '0';
        return span;
      });
      
      chars.forEach(char => ref.current?.appendChild(char));
      
      gsap.to(chars, {
        opacity: 1,
        duration: 0.03,
        stagger: 0.03,
        delay,
        ease: 'power1.out',
      });
    }
  }, [ref, options.delay]);
}

/**
 * Counter animation for numbers
 */
export function useCounterAnimation(
  ref: RefObject<HTMLElement>,
  targetValue: number,
  options: {
    delay?: number;
    duration?: number;
    decimals?: number;
    prefix?: string;
    suffix?: string;
  } = {}
) {
  useEffect(() => {
    const {
      delay = 0,
      duration = 1.5,
      decimals = 0,
      prefix = '',
      suffix = '',
    } = options;
    
    if (ref.current) {
      const obj = { value: 0 };
      
      gsap.to(obj, {
        value: targetValue,
        duration,
        delay,
        ease: 'power2.out',
        onUpdate: () => {
          if (ref.current) {
            ref.current.textContent =
              prefix + obj.value.toFixed(decimals) + suffix;
          }
        },
      });
    }
  }, [ref, targetValue, options.delay, options.duration, options.decimals, options.prefix, options.suffix]);
}

/**
 * Hover scale effect
 */
export function addHoverScale(element: HTMLElement | null, scale = 1.05) {
  if (!element) return;
  
  element.addEventListener('mouseenter', () => {
    gsap.to(element, {
      scale,
      duration: 0.3,
      ease: 'power2.out',
    });
  });
  
  element.addEventListener('mouseleave', () => {
    gsap.to(element, {
      scale: 1,
      duration: 0.3,
      ease: 'power2.out',
    });
  });
}

/**
 * Floating animation (continuous)
 */
export function useFloatingAnimation(
  ref: RefObject<HTMLElement>,
  options: {
    y?: number;
    duration?: number;
  } = {}
) {
  useEffect(() => {
    const { y = 10, duration = 2 } = options;
    
    if (ref.current) {
      gsap.to(ref.current, {
        y,
        duration,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      });
    }
    
    return () => {
      if (ref.current) {
        gsap.killTweensOf(ref.current);
      }
    };
  }, [ref, options.y, options.duration]);
}

/**
 * Neon pulse animation
 */
export function useNeonPulse(
  ref: RefObject<HTMLElement>,
  color = '#4EAAD0'
) {
  useEffect(() => {
    if (ref.current) {
      gsap.to(ref.current, {
        textShadow: `
          0 0 10px ${color},
          0 0 20px ${color},
          0 0 30px ${color},
          0 0 40px ${color}
        `,
        duration: 1,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      });
    }
    
    return () => {
      if (ref.current) {
        gsap.killTweensOf(ref.current);
      }
    };
  }, [ref, color]);
}
