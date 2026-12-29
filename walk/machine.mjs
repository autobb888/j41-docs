// The computer on which the walk types: a container of its own, without a network, without rights, with nothing of this computer but Node.js and the
// dispatcher, both read only. It is made for one walk and gone afterwards.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Typed } from './terminal.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const docker = (args, o = {}) => execFileSync('docker', args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'], ...o }).trim();

/** An address for the stand-in model, the keys of one sovagent that nobody registered (signed light: a node needs the internet, and the code for light lies in the dispatcher's repo), and the folder of a shop for data: `setup` can't be followed here, and later pages need what it leaves behind. */
const PREPARE = `mkdir -p ~/.walk && cd ~/.walk && openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 2 -subj /CN=model.example.com -addext subjectAltName=DNS:model.example.com 2>/dev/null && j41-dispatcher init -n 1 --light >/dev/null && mkdir -p ~/.j41/dispatcher/agents/data-1`;

/** @returns {Promise<{type, save, has: string[], end: Function}>} */
export async function machine({ dispatcher, modelKey }) {
  const image = docker(['build', '-q', HERE]);
  const id = docker(['run', '-d', '--rm', '--init', '--network', 'none', '--add-host', 'model.example.com:127.0.0.1', '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges',
    '--memory', '1500m', '--pids-limit', '300', '--label', 'j41-docs-walk', '-v', `${path.resolve(path.dirname(process.execPath), '..')}:/opt/node:ro`, '-v', `${path.resolve(dispatcher)}:/opt/dispatcher:ro`,
    '-v', `${HERE}:/opt/walk:ro`, '-e', 'PATH=/usr/local/bin:/usr/bin:/bin:/opt/node/bin', '-e', 'NODE_EXTRA_CA_CERTS=/home/you/.walk/cert.pem', '-e', 'LANG=C.UTF-8', '-e', 'TERM=xterm-256color', image, 'sleep', 'infinity']);
  const end = () => { try { docker(['rm', '-f', id], { stdio: 'ignore' }); } catch { /* it is gone already */ } };
  try {
    docker(['exec', id, 'bash', '-c', PREPARE]);
    docker(['exec', '-d', id, 'node', '/opt/walk/stand-in-model.mjs', '/home/you/.walk', modelKey]);
    // What a page types is held against the installed program, so an answer of the model has to be there before anybody asks.
    docker(['exec', id, 'bash', '-c', 'for i in $(seq 100); do (exec 3<>/dev/tcp/127.0.0.1/443) 2>/dev/null && exit 0; sleep 0.1; done; exit 1']);
  } catch (e) { end(); throw e; }
  return {
    has: [], end,
    type: (command) => new Typed(command, { into: ['docker', 'exec', '-i', id], env: process.env }),
    save: (name, text) => docker(['exec', '-i', id, 'bash', '-c', 'cd "$(cat ~/.walk-folder 2>/dev/null || echo ~)" && cat > "$0"', name], { input: text }),
  };
}
