import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

/**
 * Renders pack Markdown. Raw HTML is not rendered (react-markdown default).
 * Only images from the section's images/ folder are shown, so packs cannot load remote content.
 */
export default function Markdown({ text, topic, section }: { text: string; topic: string; section: string }) {
  return (
    <div className="md">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          img: ({ src, alt }) => {
            const file = typeof src === "string" ? /^(?:\.\/)?images\/([^/\\]+)$/.exec(src)?.[1] : undefined;
            return file ? (
              <img className="img-fluid" src={`/api/assets/${topic}/${section}/${file}`} alt={alt ?? ""} />
            ) : (
              <span className="text-body-secondary">[{alt || "image"}]</span>
            );
          },
          table: ({ children }) => (
            <div className="table-responsive">
              <table className="table table-sm table-bordered">{children}</table>
            </div>
          ),
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
          ),
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
