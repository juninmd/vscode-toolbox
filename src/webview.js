// Pure HTML rewrite for the Minesweeper webview, no vscode dependency.

const escapeAttr = (s) => String(s).replace(/"/g, '&quot;');

function buildMinesweepHtml(rawHtml, scriptUri, cspSource) {
  const csp = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${escapeAttr(cspSource)} 'unsafe-inline'; script-src ${escapeAttr(cspSource)};">`;
  const src = escapeAttr(scriptUri);
  return rawHtml
    .replace('<head>', `<head>\n${csp}`)
    .replace(/src="\.\/game\.js"/, () => `src="${src}"`);
}

module.exports = { buildMinesweepHtml };
