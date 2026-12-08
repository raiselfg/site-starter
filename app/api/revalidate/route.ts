import { timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import {
  array,
  maxLength,
  minLength,
  object,
  pipe,
  safeParse,
  string,
  trim,
} from 'valibot';
import { env } from '@/lib/env';

const payloadSchema = object({
  tags: pipe(
    array(pipe(string(), trim(), minLength(1), maxLength(64))),
    minLength(1),
    maxLength(32),
  ),
});

function hasValidSecret(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function POST(request: Request) {
  const expected = env.REVALIDATE_SECRET;
  if (!expected) {
    return Response.json(
      { error: 'Revalidation is not configured' },
      { status: 503 },
    );
  }

  if (!hasValidSecret(request.headers.get('x-revalidate-secret'), expected)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = safeParse(payloadSchema, rawBody);
  if (!parsed.success) {
    return Response.json({ error: 'Invalid tags payload' }, { status: 400 });
  }

  for (const tag of parsed.output.tags) {
    revalidateTag(tag, { expire: 0 });
  }

  return Response.json({ revalidated: true, tags: parsed.output.tags });
}
