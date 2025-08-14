import { BaseSchema } from '@adonisjs/lucid/schema'

export default class Partidas extends BaseSchema {
  protected tableName = 'partidas'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('creador_id').unsigned().references('id').inTable('users').onDelete('CASCADE')
      table.string('estado').defaultTo('esperando') // esperando, jugando, terminado
      table.json('colores') // Array de strings con los colores seleccionados
      table.json('jugadores').nullable() // Array de user_id
      table.json('secuencia').nullable() // Array de colores jugados
      table.integer('turno_actual').unsigned().nullable().references('id').inTable('users')
      table.integer('ganador').unsigned().nullable().references('id').inTable('users')
      table.timestamp('created_at').defaultTo(this.now())
table.timestamp('updated_at').defaultTo(this.now())
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}