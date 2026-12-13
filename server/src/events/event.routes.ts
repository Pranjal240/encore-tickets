import { Router } from 'express';
import { requireAdmin } from '../auth/auth.middleware.js';
import { parse, parseId } from '../validate.js';
import { eventSchema, eventUpdateSchema } from './event.schema.js';
import type { EventService } from './event.service.js';

export function eventRoutes(events: EventService) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(events.listUpcoming());
  });

  router.post('/', requireAdmin, (req, res) => {
    res.status(201).json(events.create(parse(eventSchema, req.body)));
  });

  router.put('/:id', requireAdmin, (req, res) => {
    res.json(events.update(parseId(req.params.id), parse(eventUpdateSchema, req.body)));
  });

  router.delete('/:id', requireAdmin, (req, res) => {
    events.remove(parseId(req.params.id));
    res.status(204).end();
  });

  return router;
}
