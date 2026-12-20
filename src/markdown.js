// Minimal safe Markdown renderer for assistant messages.
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function inline(raw) {
  let s = esc(raw);
  // inline code
  s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
  // bold, italic, strikethrough
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/~~([^~\n]+)~~/g, '<del>$1</del>');
  s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  // links (http/https only)
  s = s.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  return s;
}

// Split a GFM table row while respecting escaped pipes and inline-code pipes.
function splitTableRow(line) {
  let s = String(line == null ? '' : line).trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells = [];
  let cur = '';
  let inCode = false;
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (ch === '\\' && s[i + 1] === '|') {
      cur += '|';
      i += 1;
      continue;
    }
    if (ch === '`') {
      inCode = !inCode;
      cur += ch;
      continue;
    }
    if (ch === '|' && !inCode) {
      cells.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  cells.push(cur.trim());
  return cells;
}

function parseTableAlign(cell) {
  const c = String(cell || '').trim();
  const left = c.startsWith(':');
  const right = c.endsWith(':');
  if (left && right) return 'center';
  if (right) return 'right';
  return 'left';
}

function isTableDelimiter(line) {
  if (!line || line.indexOf('|') === -1) return false;
  const cells = splitTableRow(line);
  if (!cells.length) return false;
  return cells.every((c) => /^:?-+:?$/.test(String(c).replace(/\s+/g, '')));
}

function renderTable(headerCells, aligns, bodyRows) {
  const cols = headerCells.length;
  const alignAt = (i) => aligns[i] || 'left';
  const head = headerCells.map((c, i) => `<th class="ta-${alignAt(i)}">${inline(c) || '&nbsp;'}</th>`).join('');
  const body = bodyRows.map((row) => {
    const cells = [];
    for (let i = 0; i < cols; i += 1) {
      cells.push(`<td class="ta-${alignAt(i)}">${inline(row[i] || '') || '&nbsp;'}</td>`);
    }
    return `<tr>${cells.join('')}</tr>`;
  }).join('');
  return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead>${body ? `<tbody>${body}</tbody>` : ''}</table></div>`;
}

export function renderMarkdown(src) {
  const text = String(src == null ? '' : src).replace(/\r\n/g, '\n');
  const lines = text.split('\n');
  const out = [];
  let i = 0;
  let paragraph = [];
  let list = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    out.push('<p>' + paragraph.map(inline).join('<br>') + '</p>');
    paragraph = [];
  };
  const flushList = () => {
    if (!list) return;
    out.push(`<${list.tag}>` + list.items.map((x) => `<li>${inline(x)}</li>`).join('') + `</${list.tag}>`);
    list = null;
  };
  const flushAll = () => { flushParagraph(); flushList(); };

  while (i < lines.length) {
    const line = lines[i];
    // fenced code block
    if (/^\s*```/.test(line)) {
      flushAll();
      const first = line.replace(/^\s*```\s*/, '').trim();
      const lang = /^[a-zA-Z0-9_+#.-]+$/.test(first) ? first : '';
      const buf = [];
      i += 1;
      while (i < lines.length && !/^\s*```/.test(lines[i])) {
        buf.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      out.push(`<pre class="code-block"${lang ? ` data-lang="${esc(lang)}"` : ''}><code>${esc(buf.join('\n'))}</code></pre>`);
      continue;
    }
    // GFM table: header row followed by delimiter row (e.g. | --- | :---: | ---: |)
    if (line.indexOf('|') !== -1 && i + 1 < lines.length && isTableDelimiter(lines[i + 1])) {
      flushAll();
      const headerCells = splitTableRow(line);
      const delimCells = splitTableRow(lines[i + 1]);
      const colCount = Math.max(headerCells.length, delimCells.length);
      while (headerCells.length < colCount) headerCells.push('');
      const aligns = [];
      for (let c = 0; c < colCount; c += 1) aligns.push(parseTableAlign(delimCells[c]));
      const bodyRows = [];
      i += 2;
      while (i < lines.length) {
        const rowLine = lines[i];
        if (!rowLine.trim() || rowLine.indexOf('|') === -1) break;
        if (/^\s*```/.test(rowLine)) break;
        const cells = splitTableRow(rowLine);
        while (cells.length < colCount) cells.push('');
        bodyRows.push(cells.slice(0, colCount));
        i += 1;
      }
      out.push(renderTable(headerCells, aligns, bodyRows));
      continue;
    }
    // horizontal rule
    if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      flushAll();
      out.push('<hr>');
      i += 1;
      continue;
    }
    // heading
    const hm = line.match(/^(#{1,4})\s+(.+?)\s*#*\s*$/);
    if (hm) {
      flushAll();
      const level = Math.min(4, Math.max(2, hm[1].length + 1));
      out.push(`<h${level}>${inline(hm[2])}</h${level}>`);
      i += 1;
      continue;
    }
    // list item
    const lm = line.match(/^\s*([-*+]|\d+[.)])\s+(.+)$/);
    if (lm) {
      flushParagraph();
      const ordered = /\d/.test(lm[1]);
      const tag = ordered ? 'ol' : 'ul';
      if (!list || list.tag !== tag) {
        flushList();
        list = { tag, items: [] };
      }
      list.items.push(lm[2]);
      i += 1;
      continue;
    }
    if (!line.trim()) {
      flushAll();
      i += 1;
      continue;
    }
    // blockquote
    if (/^>\s?/.test(line)) {
      flushAll();
      const quote = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quote.push(lines[i].replace(/^>\s?/, ''));
        i += 1;
      }
      out.push('<blockquote>' + quote.map(inline).join('<br>') + '</blockquote>');
      continue;
    }
    flushList();
    paragraph.push(line);
    i += 1;
  }
  flushAll();
  return out.join('');
}
