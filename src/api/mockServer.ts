import type { Plugin } from 'vite';
import { mockApi } from './client';

export function mockApiPlugin(): Plugin {
  return {
    name: 'mock-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next();

        try {
          const url = new URL(req.url, `http://${req.headers.host}`);
          const path = url.pathname.replace('/api', '');

          if (path === '/equipment' && req.method === 'GET') {
            const data = await mockApi.getEquipment();
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));
            return;
          }

          const eqMatch = path.match(/^\/equipment\/([^/]+)$/);
          if (eqMatch && req.method === 'GET') {
            const data = await mockApi.getEquipmentById(eqMatch[1]);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data ?? {}));
            return;
          }

          const historyMatch = path.match(/^\/equipment\/([^/]+)\/history/);
          if (historyMatch && req.method === 'GET') {
            const metric = url.searchParams.get('metric') ?? 'temperature';
            const range = url.searchParams.get('range') ?? 'day';
            const data = metric === 'all'
              ? await mockApi.getEquipmentHistoryAll(historyMatch[1], range)
              : await mockApi.getEquipmentHistory(historyMatch[1], metric, range);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));
            return;
          }

          if (path === '/alerts' && req.method === 'GET') {
            const severity = url.searchParams.get('severity') ?? undefined;
            const equipmentId = url.searchParams.get('equipmentId') ?? undefined;
            const data = await mockApi.getAlerts(severity, equipmentId);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));
            return;
          }

          next();
        } catch (err) {
          next(err);
        }
      });
    },
  };
}
