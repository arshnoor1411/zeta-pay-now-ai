import { v4 as uuid } from 'uuid';

export function requestIdMiddleware(req, res, next) {
  req.requestId = 'req_' + uuid();
  res.setHeader('X-Request-Id', req.requestId);
  next();
}
