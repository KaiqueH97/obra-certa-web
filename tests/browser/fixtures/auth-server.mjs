// Serviço exclusivo do Playwright. Nunca é importado pelo aplicativo.
import { createServer } from 'node:http';

createServer((request, response) => {
  response.setHeader('Content-Type', 'application/json');
  if (request.url === '/health') {
    response.end('{}');
  } else if (request.url === '/auth/v1/user' &&
      request.headers.authorization === 'Bearer browser-calculator-fixture') {
    response.end(JSON.stringify({
      id: '11111111-1111-4111-8111-111111111111',
      aud: 'authenticated', role: 'authenticated', email: 'teste@example.test',
      app_metadata: {}, user_metadata: {},
      created_at: '2026-01-01T00:00:00Z',
    }));
  } else {
    response.writeHead(401);
    response.end(JSON.stringify({ message: 'Fixture não autorizada' }));
  }
}).listen(3178, '127.0.0.1');
