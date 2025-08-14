import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class Partida extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare creador_id: number

  @column()
  declare estado: string // esperando, jugando, terminado

  @column({ serializeAs: 'colores' })
  declare colores: string // JSON.stringify de array de strings

  @column({ serializeAs: 'jugadores' })
  declare jugadores: string | null // JSON.stringify de array de user_id

  @column({ serializeAs: 'secuencia' })
  declare secuencia: string | null // JSON.stringify de array de colores

  @column()
  declare turno_actual: number | null

  @column()
  declare ganador: number | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
} 