import type { FastifyReply, FastifyRequest } from 'fastify';
import { invalid } from './errors.js';

type Params = Record<string, string>;
type Query = Record<string, string | undefined>;

/** The id in the address, e.g. /books/:id. */
export function idOf(request: FastifyRequest, name = 'id'): number {
  const id = Number((request.params as Params)[name]);
  if (!Number.isInteger(id) || id < 1) throw invalid('This id is not valid.');
  return id;
}

export const queryOf = (request: FastifyRequest): Query => request.query as Query;

export function numberQuery(request: FastifyRequest, name: string): number | undefined {
  const value = queryOf(request)[name];
  if (value === undefined || value === '') return undefined;
  const number = Number(value);
  if (!Number.isFinite(number)) throw invalid(`"${name}" must be a number.`);
  return number;
}

export const noContent = (reply: FastifyReply) => reply.status(204).send();

/** Sends a text as a file to download. */
export const download = (reply: FastifyReply, name: string, type: string, content: string) =>
  reply
    .header('Content-Type', `${type}; charset=utf-8`)
    .header('Content-Disposition', `attachment; filename="${name}"`)
    .send(content);
