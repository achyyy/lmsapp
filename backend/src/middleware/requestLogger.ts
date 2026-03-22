import { Request, Response, NextFunction } from 'express';

export function requestLogger(req: Request, _res: Response, next: NextFunction): void {
  const start = Date.now();
  const { method, url } = req;
  console.log(`→ ${method} ${url}`);
  _res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`← ${method} ${url} ${_res.statusCode} (${ms}ms)`);
  });
  next();
}
