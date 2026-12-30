import { randomBytes, createHash } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { Problem } from './guide.ts'

const DAY = 86_400_000
export const opaque = (s: string) => createHash('sha256').update(s).digest('hex')
const token = () => randomBytes(24).toString('hex')

// Una instancia por servidor. La transacción incluye el límite agregado compartido por los pases.
export class Budget {
  db: DatabaseSync
  clock: () => number
  daily: number
  constructor(path: string, daily = 240, clock = Date.now) {
    this.db = new DatabaseSync(path)
    this.clock = clock
    this.daily = daily
    this.db.exec(`
      PRAGMA busy_timeout=2000;
      CREATE TABLE IF NOT EXISTS passes (id TEXT PRIMARY KEY, code TEXT UNIQUE, session TEXT UNIQUE,
        expires INTEGER NOT NULL, quota INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS charges (pass TEXT, action TEXT, opened INTEGER NOT NULL,
        reserved INTEGER NOT NULL, paid INTEGER, PRIMARY KEY(pass, action));
    `)
  }
  transaction<T>(action: () => T): T {
    this.db.exec('BEGIN IMMEDIATE')
    try {
      const result = action()
      this.db.exec('COMMIT')
      return result
    } catch (error) {
      this.db.exec('ROLLBACK')
      throw error
    }
  }
  issue(quota = 24) {
    if (!Number.isSafeInteger(quota) || quota < 1) throw new RangeError('Saldo inválido')
    const code = randomBytes(6).toString('hex')
    this.db
      .prepare('INSERT INTO passes VALUES (?, ?, NULL, ?, ?)')
      .run(token(), opaque(code), this.clock() + DAY, quota)
    return code
  }
  redeem(code: string) {
    const secret = token()
    const changed = this.db
      .prepare('UPDATE passes SET code=NULL, session=? WHERE code=? AND expires>?')
      .run(opaque(secret), opaque(code), this.clock()).changes
    if (!changed) throw new Problem(401, 'El pase ya se usó, ha caducado o no es válido.')
    return secret
  }
  owner(secret: string) {
    const row = this.db
      .prepare('SELECT id FROM passes WHERE session=? AND expires>?')
      .get(opaque(secret), this.clock())
    if (!row) throw new Problem(401, 'Introduce un pase vigente para seguir.')
    return String(row.id)
  }
  available(id: string) {
    const now = this.clock()
    const row = this.db
      .prepare(
        `SELECT quota -
      (SELECT coalesce(sum(coalesce(paid,reserved)),0) FROM charges WHERE pass=?) AS left
      FROM passes WHERE id=? AND expires>?`,
      )
      .get(id, id, now)
    if (!row) throw new Problem(401, 'Pase caducado.')
    const global = this.db
      .prepare(
        `SELECT coalesce(sum(coalesce(paid,reserved)),0) AS total FROM charges
      WHERE opened>=? OR paid IS NULL`,
      )
      .get(Math.floor(now / DAY) * DAY)
    return Math.min(Number(row.left), this.daily - Number(global?.total))
  }
  reserve(id: string, key: string, amount: number) {
    if (!Number.isSafeInteger(amount) || amount <= 0) throw new RangeError('Reserva inválida')
    this.transaction(() => {
      if (this.db.prepare('SELECT 1 FROM charges WHERE pass=? AND action=?').get(id, key))
        throw new Problem(409, 'Solicitud ya contabilizada.')
      if (
        this.db
          .prepare('SELECT 1 FROM charges WHERE pass=? AND paid IS NULL AND opened<=?')
          .get(id, this.clock() - 15000)
      )
        throw new Problem(503, 'Queda una reserva pendiente de conciliación.')
      if (this.available(id) < amount)
        throw new Problem(429, 'Saldo insuficiente. Puedes leer tus visitas guardadas.')
      this.db.prepare('INSERT INTO charges VALUES (?,?,?,?,NULL)').run(id, key, this.clock(), amount)
    })
  }
  settle(id: string, key: string, amount: number) {
    if (!Number.isSafeInteger(amount) || amount < 0) throw new RangeError('Consumo inválido')
    return this.transaction(() => {
      const row = this.db.prepare('SELECT reserved,paid FROM charges WHERE pass=? AND action=?').get(id, key)
      if (!row || amount > Number(row.reserved) || (row.paid !== null && row.paid !== amount))
        throw new Problem(409, 'El consumo requiere conciliación.')
      if (row.paid !== null) return false
      this.db.prepare('UPDATE charges SET paid=? WHERE pass=? AND action=?').run(amount, id, key)
      return true
    })
  }
  pending() {
    return this.db
      .prepare('SELECT pass,action,opened,reserved FROM charges WHERE paid IS NULL ORDER BY opened')
      .all()
  }
  purge() {
    this.transaction(() => {
      this.db.prepare('DELETE FROM charges WHERE paid IS NOT NULL AND opened<?').run(this.clock() - 7 * DAY)
      this.db
        .prepare('DELETE FROM passes WHERE expires<=? AND NOT EXISTS (SELECT 1 FROM charges WHERE pass=id)')
        .run(this.clock())
    })
  }
}
