import React, { useRef, useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

interface SplitTextProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  duration?: number;
  ease?: string;
  splitType?: string;
  from?: gsap.TweenVars;
  to?: gsap.TweenVars;
  threshold?: number;
  rootMargin?: string;
  textAlign?: 'left' | 'center' | 'right';
  tag?: 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  onLetterAnimationComplete?: () => void;
}

// Custom SplitText implementation
const splitTextIntoChars = (element: HTMLElement): HTMLElement[] => {
  const text = element.textContent || '';
  const chars: HTMLElement[] = [];
  
  element.innerHTML = '';
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const span = document.createElement('span');
    span.textContent = char === ' ' ? '\u00A0' : char; // Non-breaking space for spaces
    span.style.display = 'inline-block';
    element.appendChild(span);
    chars.push(span);
  }
  
  return chars;
};

const SplitText = ({
  text,
  className = '',
  style: customStyle,
  delay = 100,
  duration = 0.6,
  ease = 'power3.out',
  from = { opacity: 0, y: 40 },
  to = { opacity: 1, y: 0 },
  threshold = 0.1,
  textAlign = 'center',
  tag = 'p',
  onLetterAnimationComplete
}: SplitTextProps) => {
  const ref = useRef<HTMLElement>(null);
  const animationCompletedRef = useRef(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    if (document.fonts.status === 'loaded') {
      setFontsLoaded(true);
    } else {
      document.fonts.ready.then(() => {
        setFontsLoaded(true);
      });
    }
  }, []);

  useGSAP(
    () => {
      if (!ref.current || !text || !fontsLoaded) return;
      const el = ref.current;

      // Clear previous animation
      gsap.killTweensOf(el.children);

      // Split text into characters using our custom function
      const chars = splitTextIntoChars(el);

      if (chars.length === 0) return;

      // Set initial state
      gsap.set(chars, from);

      // Create scroll trigger animation
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: `top ${(1 - threshold) * 100}%`,
          toggleActions: 'play none none reverse',
        },
        onComplete: () => {
          if (!animationCompletedRef.current) {
            animationCompletedRef.current = true;
            onLetterAnimationComplete?.();
          }
        }
      });

      // Animate characters
      tl.to(chars, {
        ...to,
        duration,
        ease,
        stagger: delay / 1000,
      });

      return () => {
        tl.kill();
        gsap.killTweensOf(chars);
      };
    },
    { dependencies: [text, fontsLoaded, delay, duration, ease, from, to, threshold], scope: ref }
  );

  const renderTag = () => {
    const style: React.CSSProperties = {
      textAlign,
      overflow: 'hidden',
      display: 'inline-block',
      whiteSpace: 'normal',
      wordWrap: 'break-word',
      willChange: 'transform, opacity',
      ...customStyle
    };
    const classes = `split-parent ${className}`;
    
    switch (tag) {
      case 'h1':
        return (
          <h1 ref={ref as React.Ref<HTMLHeadingElement>} style={style} className={classes}>
            {text}
          </h1>
        );
      case 'h2':
        return (
          <h2 ref={ref as React.Ref<HTMLHeadingElement>} style={style} className={classes}>
            {text}
          </h2>
        );
      case 'h3':
        return (
          <h3 ref={ref as React.Ref<HTMLHeadingElement>} style={style} className={classes}>
            {text}
          </h3>
        );
      case 'h4':
        return (
          <h4 ref={ref as React.Ref<HTMLHeadingElement>} style={style} className={classes}>
            {text}
          </h4>
        );
      case 'h5':
        return (
          <h5 ref={ref as React.Ref<HTMLHeadingElement>} style={style} className={classes}>
            {text}
          </h5>
        );
      case 'h6':
        return (
          <h6 ref={ref as React.Ref<HTMLHeadingElement>} style={style} className={classes}>
            {text}
          </h6>
        );
      default:
        return (
          <p ref={ref as React.Ref<HTMLParagraphElement>} style={style} className={classes}>
            {text}
          </p>
        );
    }
  };
  
  return renderTag();
};

export default SplitText;
