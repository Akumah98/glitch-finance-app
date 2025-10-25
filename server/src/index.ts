import app from './app';
import http from 'http'; // Import Node's http module

const server = http.createServer(app);

const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

server.listen({
  port: PORT,
  host: HOST,
  exclusive: true
}, () => {
  console.log(`  Server listening on port ${PORT}`);
  console.log(`  Access the server via:`);
  console.log(`   - Local: http://localhost:${PORT}`);
  console.log(`   - Network: http://YOUR_LOCAL_IP:${PORT} (replace with your computer's local IP)`);
});