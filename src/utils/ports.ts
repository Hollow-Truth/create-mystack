// ─────────────────────────────────────────────────────────────────────────────
// ports.ts — Verifica disponibilidad de puertos en el host
// ─────────────────────────────────────────────────────────────────────────────
import net from 'net';

/** Devuelve true si el puerto está libre para usar */
export function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => {
      server.close();
      resolve(true);
    });
    server.listen(port, '0.0.0.0');
  });
}

/** Busca el primer puerto libre a partir de `preferred` */
export async function findAvailablePort(preferred: number): Promise<number> {
  let port = preferred;
  while (!(await isPortAvailable(port))) {
    port++;
  }
  return port;
}
