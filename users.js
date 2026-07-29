import axios from 'axios';
import pg from 'pg';
import { trace, SpanStatusCode } from '@opentelemetry/api';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const tracer = trace.getTracer('app');

export async function getUser(id) {
  const span = await tracer.startActiveSpan('getUser', async (span) => {
    try {
      const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
      span.end();
      return rows[0] ?? null;
    } catch (e) {
      span.recordException(e);
      span.setStatus({ code: SpanStatusCode.ERROR });
      span.end();
      throw e;
    }
  });
}

export async function enrichUser(user) {
  const span = await tracer.startActiveSpan('enrichUser', async (span) => {
    try {
      const res = await axios.get(`https://api.github.com/users/${user.login}`);
      span.end();
      return { ...user, avatar: res.data.avatar_url };
    } catch (e) {
      span.recordException(e);
      span.setStatus({ code: SpanStatusCode.ERROR });
      span.end();
      throw e;
    }
  });
}

export async function notifySlack(text) {
  const span = await tracer.startActiveSpan('notifySlack', async (span) => {
    try {
      await fetch(process.env.SLACK_WEBHOOK, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      span.end();
    } catch (e) {
      span.recordException(e);
      span.setStatus({ code: SpanStatusCode.ERROR });
      span.end();
      throw e;
    }
  });
}
