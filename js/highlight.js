// Colours PHP code examples. Not a full tokenizer: comments, strings, tags,
// variables, keywords, numbers and function names.
const TOKENS = new RegExp([
    /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/|#(?!\[)[^\n]*)/,
    /(?<string>'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")/,
    /(?<tag><\?php|<\?=|\?>)/,
    /(?<variable>\$\w+)/,
    /(?<keyword>\b(?:echo|if|else|return|function|fn|new|class|public|readonly|enum|case|match|true|false|null)\b)/,
    /(?<number>\b\d+(?:\.\d+)?\b)/,
    /(?<call>\b[a-zA-Z_]\w*(?=\())/,
].map((part) => part.source).join('|'), 'g');

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function highlightPhp(code) {
    let out = '';
    let end = 0;
    for (const match of code.matchAll(TOKENS)) {
        const [kind] = Object.entries(match.groups).find(([, value]) => value !== undefined);
        out += escape(code.slice(end, match.index)) + `<span class="tok-${kind}">${escape(match[0])}</span>`;
        end = match.index + match[0].length;
    }
    return out + escape(code.slice(end));
}
