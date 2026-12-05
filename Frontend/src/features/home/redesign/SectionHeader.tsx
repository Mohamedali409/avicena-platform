"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

export const EASE_SMOOTH = [0.16, 1, 0.3, 1] as const;

export function FadeInView({
  children,
  delay = 0,
  className = "",
  ...rest
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
} & Omit<HTMLMotionProps<"div">, "children">) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay, ease: EASE_SMOOTH }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  eyebrow,
  icon,
  title,
  description,
  align = "center",
}: {
  eyebrow: string;
  icon?: ReactNode;
  title: string;
  description: string;
  align?: "center" | "start";
}) {
  const isCenter = align === "center";
  return (
    <FadeInView
      className={
        isCenter
          ? "mx-auto mb-12 max-w-2xl text-center"
          : "mb-10 max-w-2xl text-right"
      }
    >
      <div
        className={`mb-4 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/[0.06] px-4 py-1.5 text-xs font-bold text-primary backdrop-blur-sm ${
          isCenter ? "" : ""
        }`}
      >
        {icon}
        <span>{eyebrow}</span>
      </div>
      <h2 className="text-2xl font-extrabold tracking-tight text-[#0b1c30] sm:text-3xl lg:text-[34px] lg:leading-[1.25]">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
        {description}
      </p>
    </FadeInView>
  );
}
