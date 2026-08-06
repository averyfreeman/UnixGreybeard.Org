import type { MDXComponents } from "mdx/types";

/**
 * Global MDX mappings. Typography is handled by the `.prose` wrapper in
 * `app/globals.css`, so these only add structural/accessibility tweaks.
 */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    a: ({ href, ...props }) => {
      const isExternal = typeof href === "string" && /^https?:\/\//.test(href);
      return (
        <a
          href={href}
          {...(isExternal
            ? { target: "_blank", rel: "noreferrer noopener" }
            : {})}
          {...props}
        />
      );
    },
    table: (props) => (
      <div className="overflow-x-auto">
        <table {...props} />
      </div>
    ),
    ...components,
  };
}
