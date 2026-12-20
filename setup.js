'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const webpush = require('web-push');

const ROOT = __dirname;
const CONFIG_PATH = path.join(ROOT, 'config.json');

function detectServiceJson() {
  const candidates = [];
  try {
    const cmd = process.platform === 'win32' ? 'opencode.cmd' : 'opencode';
    const r = spawnSync(cmd, ['debug', 'paths'], { encoding: 'utf8', timeout: 6000, windowsHide: true, shell: true });
    if (r && r.stdout) {
      const m = r.stdout.match(/^\s*state\s+(.+?)\s*$/m);
      if (m && m[1]) candidates.push(path.join(m[1].trim(), 'opencode', 'service.json'));
    }
  } catch {}
  if (process.env.KKCODE_SERVICE_JSON) candidates.push(process.env.KKCODE_SERVICE_JSON);
  if (process.env.XDG_STATE_HOME) candidates.push(path.join(process.env.XDG_STATE_HOME, 'opencode', 'service.json'));
  candidates.push(path.join(process.env.USERPROFILE || process.env.HOME || '', '.local', 'state', 'opencode', 'service.json'));
  candidates.push('F:\\OpenCodePortable\\.local\\state\\opencode\\service.json');
  return candidates.find((p) => p && fs.existsSync(p)) || '';
}

function main() {
  const force = process.argv.includes('--force');
  if (fs.existsSync(CONFIG_PATH) && !force) {
    console.log('config.json already exists:', CONFIG_PATH);
    console.log('Use "node setup.js --force" to regenerate (existing token/VAPID keys will be replaced).');
    return;
  }

  const vapid = webpush.generateVAPIDKeys();
  const config = {
    port: Number(process.env.PORT || 4310),
    token: crypto.randomBytes(24).toString('hex'),
    upstreamMode: 'service',
    serviceJson: detectServiceJson(),
    standaloneUrl: 'http://127.0.0.1:4096',
    standalonePassword: '',
    vapid: {
      publicKey: vapid.publicKey,
      privateKey: vapid.privateKey,
      subject: 'mailto:admin@example.com'
    },
    sessionLimit: 50,
    turnLimit: 8,
    messageFetchLimit: 200,
    defaultDirectory: 'F:\\opencode',
    appName: 'ICODE',
    deviceName: os.hostname()
  };
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n', 'utf8');
  try { fs.chmodSync(CONFIG_PATH, 0o600); } catch {}
  console.log('Created:', CONFIG_PATH);
  console.log('Service JSON:', config.serviceJson || '(not found)');
  console.log('Run: node agent.js');
}

main();
