import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
  onLinkClick?: (href: string) => void;
}

export function MarkdownRenderer({ content, onLinkClick }: MarkdownRendererProps) {
  return (
    <div className="markdown-body">
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({node, href, children, ...props}) => {
            if (href && !href.startsWith('http') && !href.startsWith('mailto')) {
              return (
                <a 
                  href={href} 
                  onClick={(e) => {
                    e.preventDefault();
                    if (onLinkClick) onLinkClick(href);
                  }}
                  {...props}
                >
                  {children}
                </a>
              );
            }
            return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>;
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
