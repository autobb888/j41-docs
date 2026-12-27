// A model that nobody has to pay. It answers like a provider, over https and under the name model.example.com, which only the walk's machine knows. Its key
// is the word that the walk types, and a page can't tell it from a real one.
import fs from 'node:fs';
import https from 'node:https';

const [, , folder, key] = process.argv;
const MODELS = ['made-up-model'];
const send = (res, status, body) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };
https.createServer({ key: fs.readFileSync(`${folder}/key.pem`), cert: fs.readFileSync(`${folder}/cert.pem`) }, async (req, res) => {
  let body = '';
  for await (const part of req) body += part;
  if (req.headers.authorization !== `Bearer ${key}`) return send(res, 401, { error: { message: 'Incorrect API key provided', code: 'invalid_api_key' } });
  if (req.url === '/v1/models') return send(res, 200, { data: MODELS.map((id) => ({ id })) });
  if (req.url !== '/v1/chat/completions') return send(res, 404, { error: { message: 'Not found' } });
  const { model } = JSON.parse(body || '{}');
  if (!MODELS.includes(model)) return send(res, 404, { error: { message: `The model ${model} does not exist`, code: 'model_not_found' } });
  return send(res, 200, { choices: [{ message: { role: 'assistant', content: 'pong' }, finish_reason: 'stop' }], usage: { prompt_tokens: 3, completion_tokens: 1, total_tokens: 4 } });
}).listen(443, '127.0.0.1', () => console.log('ready'));
