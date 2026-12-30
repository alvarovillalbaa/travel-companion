import { existsSync } from 'node:fs'
import { Budget } from '../../packages/domain/budget.ts'

// Solo para el operador local con el servidor detenido. Ninguna ruta HTTP cambia el saldo.
const path = '.local/pases.sqlite'
if (!existsSync(path)) throw new Error('No hay un registro local de pases.')
const budget = new Budget(path)
const args = process.argv.slice(2)
try {
  if (!args.length) {
    console.log(JSON.stringify(budget.pending(), null, 2))
  } else {
    const [pass, action, units] = args
    if (
      args.length !== 3 ||
      !/^[a-f0-9]{48}$/.test(pass) ||
      !/^[a-f0-9]{64}$/.test(action) ||
      !/^\d+$/.test(units)
    )
      throw new Error('Se requieren pass, action y unidades enteras verificadas.')
    const changed = budget.settle(pass, action, Number(units))
    console.log(changed ? 'Reserva conciliada.' : 'Ya estaba conciliada con ese importe.')
  }
} finally {
  budget.db.close()
}
