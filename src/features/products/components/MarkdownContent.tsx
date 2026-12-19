import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";

interface MarkdownContentProps {
  content: string;
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  return (
    <div
      className="
        overflow-x-auto text-sm leading-8 text-muted-foreground
        [&_h1]:mb-4 [&_h1]:mt-7 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:leading-relaxed [&_h1]:text-foreground
        [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:leading-relaxed [&_h2]:text-foreground
        [&_h3]:mb-3 [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-foreground
        [&_h4]:mb-2 [&_h4]:mt-5 [&_h4]:text-base [&_h4]:font-bold [&_h4]:text-foreground
        [&_p]:mb-4 [&_p]:leading-8
        [&_strong]:font-bold [&_strong]:text-foreground
        [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pr-6
        [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pr-6
        [&_li]:leading-8
        [&_blockquote]:my-4 [&_blockquote]:border-r-4 [&_blockquote]:border-primary [&_blockquote]:bg-surface [&_blockquote]:px-4 [&_blockquote]:py-3
        [&_a]:text-primary [&_a]:underline
        [&_hr]:my-6 [&_hr]:border-border
        [&_table]:w-full [&_table]:border-collapse
        [&_th]:border [&_th]:border-border [&_th]:bg-surface [&_th]:p-3 [&_th]:text-right [&_th]:font-bold [&_th]:text-foreground
        [&_td]:border [&_td]:border-border [&_td]:p-3
      "
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
