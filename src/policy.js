'use strict';
const path = require('node:path');
const fs = require('node:fs/promises');
function modelName(value) {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_.-]*(?:\/[a-zA-Z0-9][a-zA-Z0-9_.-]*)?(?::[a-zA-Z0-9][a-zA-Z0-9_.-]*)?$/.test(value) || /cloud|remote/i.test(value)) throw Error('Use a local model tag, not a cloud model.');
  return value;
}
function localModel(info) {
  if (!info || info.remote_host || info.remote_model || info.details?.remote_host || info.details?.remote_model || /cloud/i.test(String(info.details?.format || '')) || /\bcloud\b/i.test(String(info.model_info?.['general.architecture'] || ''))) throw Error('Remote model refused.');
  return info;
}
function codeOnly(text) {
  const s = text.trim(); const m = s.match(/^```[^\n]*\n([\s\S]*?)\n```$/);
  if (m) return m[1];
  if (!s || s.includes('```')) throw Error('Expected one complete code block or raw code. Try again.');
  return s;
}
function sensitive(file) {return /(^|[\\/])(\.env(?:\.[^\\/]*)?|\.git|\.npmrc|\.netrc|\.aws|\.ssh|credentials[^\\/]*|secrets?[^\\/]*|id_rsa[^\\/]*)([\\/]|$)|\.(pem|key|p12|pfx)$/i.test(file);}
async function safeNewPath(root, relative) {
  if (typeof relative !== 'string' || !relative || path.isAbsolute(relative) || relative.includes('\\') || relative.split('/').some(p=>!p||p==='.'||p==='..'||p.includes(':')) || sensitive(relative)) throw Error('Invalid or sensitive relative path.');
  const actualRoot=await fs.realpath(root); const target=path.join(actualRoot,relative); const parent=await fs.realpath(path.dirname(target));
  const rel=path.relative(actualRoot,parent); if(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel)) throw Error('Path escapes workspace.');
  // Parent must already exist; do not follow symlinks outside the workspace.
  try {await fs.lstat(target); throw Error('File already exists. Use Edit instead.');} catch(e){if(e.code!=='ENOENT')throw e;}
  return target;
}
module.exports={modelName,localModel,codeOnly,sensitive,safeNewPath};
