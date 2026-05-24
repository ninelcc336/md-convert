import { marked } from 'marked';

export class TxtConverter {
  convert(markdown) {
    if (!markdown || !markdown.trim()) return '';
    const tokens = marked.lexer(markdown, { gfm: true });
    return this._renderBlocks(tokens, { listDepth: 0 });
  }

  _renderBlocks(tokens, ctx) {
    if (!tokens) return '';
    const lines = [];
    for (const token of tokens) {
      const result = this._renderBlock(token, ctx);
      if (result !== '') {
        lines.push(result);
      }
    }
    return lines.join('\n');
  }

  _renderBlock(token, ctx) {
    switch (token.type) {
      case 'heading':
        return this._renderHeading(token);
      case 'paragraph':
        return this._renderParagraph(token);
      case 'text':
        return this._renderText(token);
      case 'code':
      case 'fences':
        return this._renderCode(token);
      case 'blockquote':
        return this._renderBlockquote(token, ctx);
      case 'list':
        return this._renderList(token, ctx);
      case 'table':
        return this._renderTable(token);
      case 'space':
      case 'hr':
        return '';
      case 'html':
        return '';
      case 'def':
        return '';
      default:
        return '';
    }
  }

  // --- Inline ---

  _renderInline(tokens) {
    if (!tokens) return '';
    let result = '';
    for (const token of tokens) {
      switch (token.type) {
        case 'text':
          result += token.text;
          break;
        case 'strong':
        case 'em':
        case 'del':
          result += this._renderInline(token.tokens);
          break;
        case 'codespan':
          result += token.text;
          break;
        case 'link':
          result += this._renderInline(token.tokens);
          break;
        case 'image':
          result += token.text || '';
          break;
        case 'br':
          result += '\n';
          break;
        case 'escape':
          result += token.text;
          break;
        case 'html':
          break;
        default:
          if (token.text) result += token.text;
          break;
      }
    }
    return result;
  }

  // --- Blocks ---

  _renderHeading(token) {
    const text = this._renderInline(token.tokens);
    if (token.depth === 1) {
      return `${text}\n${'='.repeat(text.length)}`;
    }
    if (token.depth === 2) {
      return `${text}\n${'-'.repeat(text.length)}`;
    }
    return `${'#'.repeat(token.depth)} ${text}`;
  }

  _renderParagraph(token) {
    return this._renderInline(token.tokens);
  }

  _renderText(token) {
    if (token.tokens) return this._renderInline(token.tokens);
    return token.text || '';
  }

  _renderCode(token) {
    const lines = token.text.split('\n');
    // Trim trailing empty line from end-of-fence
    if (lines.length > 1 && lines[lines.length - 1] === '') {
      lines.pop();
    }
    const result = lines.join('\n');
    if (token.lang && token.lang.trim()) {
      return `[${token.lang}]\n${result}`;
    }
    return result;
  }

  _renderBlockquote(token, ctx) {
    const content = this._renderBlocks(token.tokens, ctx);
    return content
      .split('\n')
      .map((line) => `  ${line}`)
      .join('\n');
  }

  _renderList(token, ctx) {
    const { listDepth } = ctx;
    const indent = '  '.repeat(listDepth);
    const lines = [];

    for (let i = 0; i < token.items.length; i++) {
      const item = token.items[i];
      const marker = token.ordered
        ? `${(token.start || 1) + i}.`
        : '-';

      // Separate paragraph/task text from nested lists
      let itemText = '';
      const nestedLists = [];

      for (const block of item.tokens) {
        if (block.type === 'list') {
          nestedLists.push(block);
        } else if (block.type === 'paragraph') {
          if (itemText) itemText += '\n';
          itemText += this._renderInline(block.tokens);
        } else if (block.type === 'text') {
          if (itemText) itemText += '\n';
          itemText += this._renderInline(block.tokens || []);
        } else {
          const rendered = this._renderBlock(block, ctx);
          if (rendered) {
            if (itemText) itemText += '\n';
            itemText += rendered;
          }
        }
      }

      // Task checkbox
      if (item.task) {
        itemText = `${item.checked ? '☑' : '☐'} ${itemText}`;
      }

      // Reflow multi-line item text so continuation lines are indented
      const itemLines = itemText.split('\n');
      const firstLine = `${indent}${marker} ${itemLines[0]}`;
      lines.push(firstLine);
      const contIndent = indent + '  ';
      for (let j = 1; j < itemLines.length; j++) {
        lines.push(`${contIndent}${itemLines[j]}`);
      }

      // Render nested lists at increased depth
      for (const nested of nestedLists) {
        lines.push(this._renderList(nested, { listDepth: listDepth + 1 }));
      }
    }

    return lines.join('\n');
  }

  _renderTable(token) {
    const { align } = token;
    const getText = (cell) => this._renderInline(cell.tokens);
    const numCols = token.header.length;
    if (numCols === 0) return '';

    const headerTexts = token.header.map(getText);
    const rowsTexts = token.rows.map((row) => row.map(getText));

    // Calculate max column widths
    const colWidths = Array(numCols).fill(3);
    for (let i = 0; i < numCols; i++) {
      colWidths[i] = Math.max(colWidths[i], headerTexts[i].length);
      for (const row of rowsTexts) {
        colWidths[i] = Math.max(colWidths[i], row[i].length);
      }
    }

    const pad = (text, width, al) => {
      if (al === 'right') return text.padStart(width);
      if (al === 'center') {
        const left = Math.floor((width - text.length) / 2);
        return ' '.repeat(left) + text + ' '.repeat(width - text.length - left);
      }
      return text.padEnd(width);
    };

    const buildRow = (cells) =>
      '| ' + cells.map((text, i) => pad(text, colWidths[i], align[i])).join(' | ') + ' |';

    const sepCol = (width, al) => {
      if (al === 'center') return ':' + '-'.repeat(width - 2) + ':';
      if (al === 'right') return '-'.repeat(width - 1) + ':';
      return '-'.repeat(width);
    };

    const lines = [];
    lines.push(buildRow(headerTexts));
    lines.push('| ' + colWidths.map((w, i) => sepCol(w, align[i])).join(' | ') + ' |');
    for (const row of rowsTexts) {
      lines.push(buildRow(row));
    }
    return lines.join('\n');
  }
}
