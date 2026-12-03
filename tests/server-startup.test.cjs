const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const http = require('node:http');
const path = require('node:path');
const { once } = require('node:events');
const test = require('node:test');

const root = path.resolve(__dirname, '..');

test('server uses an available port when its default port is occupied', async () => {
  const blocker = http.createServer();
  let ownsDefaultPort = false;
  try {
    await new Promise((resolve, reject) => {
      blocker.once('error', error => error.code === 'EADDRINUSE' ? resolve() : reject(error));
      blocker.listen(3000, '127.0.0.1', () => {
        ownsDefaultPort = true;
        resolve();
      });
    });

    const child = spawn(process.execPath, ['server.js'], {
      cwd: root,
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let output = '';
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', chunk => { output += chunk; });
    const urlPromise = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error(`Server did not report a URL: ${output}`)), 5000);
      child.stdout.on('data', chunk => {
        output += chunk;
        const match = output.match(/http:\/\/127\.0\.0\.1:(\d+)/);
        if (match) {
          clearTimeout(timeout);
          resolve({ url: match[0], port: Number(match[1]) });
        }
      });
      child.once('error', error => {
        clearTimeout(timeout);
        reject(error);
      });
      child.once('exit', code => {
        if (code !== null && code !== 0) {
          clearTimeout(timeout);
          reject(new Error(`Server exited with code ${code}: ${output}`));
        }
      });
    });

    try {
      const { url, port } = await urlPromise;
      assert.notEqual(port, 3000);
      const response = await new Promise((resolve, reject) => {
        http.get(`${url}/teacher.html`, resolve).on('error', reject);
      });
      response.resume();
      assert.equal(response.statusCode, 200);
    } finally {
      child.kill();
      await once(child, 'exit');
    }
  } finally {
    if (ownsDefaultPort) await new Promise(resolve => blocker.close(resolve));
  }
}, { timeout: 8000 });