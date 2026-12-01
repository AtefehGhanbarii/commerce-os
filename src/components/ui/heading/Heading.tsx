import { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/src/lib/utils";
import { typography } from "@/src/styles/tokens";

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

type HeadingVariant = "display" | "h1" | "h2" | "h3";

type HeadingTag = `h${HeadingLevel}`;

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  children: ReactNode;
  level?: HeadingLevel;
  variant?: HeadingVariant;
};

const headingStyles: Record<HeadingVariant, string> = {
  display: cn(
    typography.display.size,
    typography.display.weight,
    typography.display.leading,
    typography.display.tracking,
  ),

  h1: cn(
    typography.h1.size,
    typography.h1.weight,
    typography.h1.leading,
    typography.h1.tracking,
  ),

  h2: cn(
    typography.h2.size,
    typography.h2.weight,
    typography.h2.leading,
    typography.h2.tracking,
  ),

  h3: cn(
    typography.h3.size,
    typography.h3.weight,
    typography.h3.leading,
    typography.h3.tracking,
  ),
};

export function Heading({
  level = 2,
  variant = "h2",
  children,
  className,
  ...props
}: HeadingProps) {
  const Component = `h${level}` as HeadingTag;

  return (
    <Component
      className={cn("text-foreground", headingStyles[variant], className)}
      {...props}
    >
      {children}
    </Component>
  );
}
