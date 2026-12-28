import type { Request, Response } from 'express';
import { invalid } from './errors.js';

type Query = Record<string, string | undefined>;

/** The id in the address, e.g. /books/:id. */
export function idOf(request: Request, name = 'id'): number {
  const id = Number(request.params[name]);
  if (!Number.isInteger(id) || id < 1) throw invalid('This id is not valid.');
  return id;
}

export const queryOf = (request: Request): Query => request.query as Query;

export function numberQuery(request: Request, name: string): number | undefined {
  const value = queryOf(request)[name];
  if (value === undefined || value === '') return undefined;
  const number = Number(value);
  if (!Number.isFinite(number)) throw invalid(`"${name}" must be a number.`);
  return number;
}

export const noContent = (response: Response): void => {
  response.status(204).end();
};

/** Sends a text as a file to download. */
export function download(response: Response, name: string, type: string, content: string): void {
  response
    .setHeader('Content-Type', `${type}; charset=utf-8`)
    .setHeader('Content-Disposition', `attachment; filename="${name}"`)
    .send(content);
}
