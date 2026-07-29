import { Span, SpanStart, SpanEnd, Start, End } from 'opentelemetry/trace';
import { createSpan, captureSpan } from '@opentelemetry/trace-sodium-js';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

export async function getUser(id) {
▁▁const span = createSpan('getUser', { attributes: { userId: id } });
▁▁span.start();

▁▁try {
▁▁▁▁const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
▁▁▁▁span.end();
▁▁▁▁return rows[0] ?? null;
▁▁} catch (err) {
▁▁▁▁span.recordError(err);
▁▁▁▁span.end();
▁▁▁▁console.error("Error fetching user:", err);
▁▁▁▁throw err;
▁▁}
}

export async function enrichUser(user) {
▁▁const span = createSpan('enrichUser', { attributes: { username: user.login } });
▁▁span.start();

▁▁try {
▁▁▁▁const res = await axios.get(`https://api.github.com/users/${user.login}`);
▁▁▁▁span.end();
▁▁▁▁return { ...user, avatar: res.data.avatar_url };
▁▁} catch (err) {
▁▁▁▁span.recordError(err);
▁▁▁▁span.end();
▁▁▁▁console.error("Error enriching user:", err);
▁▁▁▁throw err;
▁▁}
}

export async function notifySlack(text) {
▁▁const span = createSpan('notifySlack', { attributes: { message: text } });
▁▁span.start();

▁▁try {
▁▁▁▁await fetch(process.env.SLACK_WEBHOOK, {
▁▁▁▁▁▁method: 'POST',
▁▁▁▁▁▁headers: { 'content-type': 'application/json' },
▁▁▁▁▁▁body: JSON.stringify({ text }),
▁▁▁▁});
▁▁▁▁span.end();
▁▁} catch (err) {
▁▁▁▁span.recordError(err);
▁▁▁▁span.end();
▁▁▁▁console.error("Error notifying Slack:", err);
▁▁▁▁throw err;
▁▁}
}
