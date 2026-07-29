import axios from 'axios';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

export async function getUser(id) {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return rows[0] ?? null;
}

export async function enrichUser(user) {
  const res = await axios.get(`https://api.github.com/users/${user.login}`);
  return { ...user, avatar: res.data.avatar_url };
}

export async function notifySlack(text) {
  await fetch(process.env.SLACK_WEBHOOK, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text }),
  });
}
