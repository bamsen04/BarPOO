import MarkdownIt from "markdown-it";

// html: false, so a recipe from an imported file can never run code in the page
const md = new MarkdownIt({ html: false, linkify: true, breaks: true });

// links open in a new tab, so the bar stays open
md.renderer.rules.link_open = (tokens, i, options, _env, self) => {
  tokens[i]!.attrSet("target", "_blank");
  tokens[i]!.attrSet("rel", "noopener");
  return self.renderToken(tokens, i, options);
};

export const renderMarkdown = (text: string) => md.render(text);
