// koneksi ke postgresql memakai pool dari paket pg
import { Pool, types } from 'pg';

// kolom date dikembalikan sebagai teks 'yyyy-mm-dd' agar tidak bergeser zona waktu
types.setTypeParser(1082, (v) => v);
// hasil count(*) & kolom numeric dikembalikan sebagai number
types.setTypeParser(20, (v) => parseInt(v, 10));
types.setTypeParser(1700, (v) => parseFloat(v));

function zonaWaktuKlinik() {
  const tz = process.env.TZ_KLINIK || '';
  if (/^[A-Za-z_]+\/[A-Za-z_]+$/.test(tz)) return tz;
  return 'Asia/Makassar';
}

// pool disimpan di globalthis supaya tidak dibuat ulang saat hot reload
let pool = globalThis.__poolDentalSintara;
if (!pool) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    // current_date & now() mengikuti zona waktu klinik
    options: `-c timezone=${zonaWaktuKlinik()}`,
  });
  globalThis.__poolDentalSintara = pool;
}

/** menjalankan query berparameter ($1, $2, ...) sehingga aman dari sql injection */
export async function query(teksSql, params = []) {
  return pool.query(teksSql, params);
}

/** mengambil satu baris (atau null) */
export async function satu(teksSql, params = []) {
  const { rows } = await pool.query(teksSql, params);
  if (rows.length === 0) return null;
  return rows[0];
}

/** mengambil banyak baris */
export async function banyak(teksSql, params = []) {
  const { rows } = await pool.query(teksSql, params);
  return rows;
}

/** menjalankan beberapa query dalam satu transaksi begin ... commit / rollback */
export async function transaksiDb(fungsi) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const hasil = await fungsi(client);
    await client.query('COMMIT');
    return hasil;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
