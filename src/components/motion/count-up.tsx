"use client";

import * as React from "react";
import {
  useInView,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";

export function CountUp({
  to,
  duration = 1.8,
  decimals = 0,
  className,
}: {
  to: number;
  duration?: number;
  decimals?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, {
    duration: duration * 1000,
    bounce: 0,
  });

  React.useEffect(() => {
    if (inView) motionValue.set(reduce ? to : to);
  }, [inView, to, motionValue, reduce]);

  React.useEffect(() => {
    if (reduce && ref.current) {
      ref.current.textContent = formatValue(to, decimals);
      return;
    }
    return spring.on("change", (latest) => {
      if (ref.current) ref.current.textContent = formatValue(latest, decimals);
    });
  }, [spring, decimals, reduce, to]);

  return (
    <span ref={ref} className={className}>
      {formatValue(0, decimals)}
    </span>
  );
}

function formatValue(value: number, decimals: number) {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number(value.toFixed(decimals)));
}
