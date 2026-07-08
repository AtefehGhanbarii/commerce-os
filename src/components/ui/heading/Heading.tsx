type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

type HeadingProps = React.HTMLAttributes<HTMLHeadingElement> & {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
};

export function Heading({ level = 1, children, ...props }: HeadingProps) {
  const Component = `h${level}` as HeadingTag;

  return <Component {...props}>{children}</Component>;
}
