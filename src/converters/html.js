import { marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export class HtmlConverter {
  constructor({ cssFile = null } = {}) {
    this.cssFile = cssFile;
    this._setupMarked();
  }

  _setupMarked() {
    marked.use(
      markedHighlight({
        langPrefix: 'hljs language-',
        highlight(code, lang) {
          const language = hljs.getLanguage(lang) ? lang : 'plaintext';
          return hljs.highlight(code, { language }).value;
        },
      })
    );
  }

  convert(markdown) {
    if (!markdown || !markdown.trim()) {
      return this._buildHtml('', '');
    }

    const body = marked.parse(markdown, { gfm: true, breaks: false });
    const highlightCss = this._loadHighlightCss();
    const customCss = this.cssFile ? readFileSync(this.cssFile, 'utf-8') : '';
    return this._buildHtml(body, highlightCss + '\n' + customCss);
  }

  _loadHighlightCss() {
    try {
      const cssPath = require.resolve('highlight.js/styles/github.css');
      return readFileSync(cssPath, 'utf-8');
    } catch {
      return '';
    }
  }

  _buildHtml(body, css) {
    const cssBlock = css.trim() ? `<style>\n${css.trim()}\n</style>\n` : '';
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${cssBlock}</head>
<body>
${body}
</body>
</html>`;
  }
}
