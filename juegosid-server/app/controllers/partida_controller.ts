import type { HttpContext } from '@adonisjs/core/http'
import Partida from '#models/partida'
import User from '#models/user'

function safeParseArray(val: any) {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val);
    } catch {
      return val.includes(',') ? val.split(',') : [val];
    }
  }
  return [];
}

function safeParseArrayInput(val: any) {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val);
    } catch {
      return val.includes(',') ? val.split(',') : [val];
    }
  }
  return [];
}

export default class PartidaController {
  // Crear una nueva partida
  async create({ request, response }: HttpContext) {
    const { creador_id, colores } = request.only(['creador_id', 'colores'])
    if (!creador_id || !colores || !Array.isArray(colores) || colores.length < 2) {
      return response.status(400).json({
        success: false,
        message: 'Datos insuficientes o inválidos. Se requiere creador_id y al menos 2 colores.'
      })
    }
    try {
      const partida = await Partida.create({
        creador_id,
        estado: 'esperando',
        colores: JSON.stringify(colores),
        jugadores: JSON.stringify([creador_id]),
        secuencia: JSON.stringify([]),
        turno_actual: creador_id,
        ganador: null
      })
      const partidaObj = partida.toJSON ? partida.toJSON() : { ...partida }
      partidaObj.colores = safeParseArray(partidaObj.colores)
      partidaObj.jugadores = safeParseArray(partidaObj.jugadores)
      partidaObj.secuencia = safeParseArray(partidaObj.secuencia)
      return response.status(201).json({
        success: true,
        message: 'Partida creada exitosamente',
        data: { partida: partidaObj }
      })
    } catch (error: any) {
      return response.status(500).json({
        success: false,
        message: 'Error al crear la partida',
        error: error.message
      })
    }
  }

  // Unirse a una partida existente
  async join({ request, response, params }: HttpContext) {
    const partidaId = params.id
    const { user_id } = request.only(['user_id'])
    if (!user_id) {
      return response.status(400).json({
        success: false,
        message: 'Falta el user_id.'
      })
    }
    try {
      const partida = await Partida.find(partidaId)
      if (!partida) {
        return response.status(404).json({
          success: false,
          message: 'Partida no encontrada.'
        })
      }
      if (partida.estado !== 'esperando') {
        return response.status(400).json({
          success: false,
          message: 'La partida ya ha comenzado o ha terminado.'
        })
      }
      let jugadores: any[] = []
      if (partida.jugadores) {
        if (typeof partida.jugadores === 'string') {
          jugadores = JSON.parse(partida.jugadores)
        } else if (Array.isArray(partida.jugadores)) {
          jugadores = partida.jugadores
        }
      }
      if (jugadores.includes(user_id)) {
        return response.status(400).json({
          success: false,
          message: 'El usuario ya está en la partida.'
        })
      }
      if (jugadores.length >= 2) {
        return response.status(400).json({
          success: false,
          message: 'La partida ya tiene dos jugadores.'
        })
      }
      jugadores.push(user_id)
      partida.jugadores = JSON.stringify(jugadores)
      // Si ya hay dos jugadores, cambiar estado a "jugando"
      if (jugadores.length === 2) {
        partida.estado = 'jugando'
      }
      await partida.save()
      const partidaObj = partida.toJSON ? partida.toJSON() : { ...partida }
      partidaObj.colores = safeParseArray(partidaObj.colores)
      partidaObj.jugadores = safeParseArray(partidaObj.jugadores)
      partidaObj.secuencia = safeParseArray(partidaObj.secuencia)
      return response.status(200).json({
        success: true,
        message: 'Te has unido a la partida.',
        data: partidaObj
      })
    } catch (error: any) {
      return response.status(500).json({
        success: false,
        message: 'Error al unirse a la partida',
        error: error.message
      })
    }
  }

  // Listar solo partidas en estado 'esperando'
  async list({ response }: HttpContext) {
    try {
      const partidas = await Partida.query().where('estado', 'esperando')
      const result = await Promise.all(
        partidas.map(async (p: any) => {
          const obj: any = p.toJSON ? p.toJSON() : { ...p }
          try {
            const creador = await User.find(p.creador_id as any)
            obj.creadorName = creador?.name || null
          } catch {
            obj.creadorName = null
          }
          return obj
        })
      )
      return response.status(200).json({
        success: true,
        data: result,
      })
    } catch (error: any) {
      return response.status(500).json({
        success: false,
        message: 'Error al listar las partidas',
        error: error.message
      })
    }
  }

  // Listar partidas donde participa el usuario (por user_id)
  async myGames({ request, response }: HttpContext) {
    const user_id = request.input('user_id')
    if (!user_id) {
      return response.status(400).json({
        success: false,
        message: 'Falta el user_id.'
      })
    }
    try {
      const partidas = await Partida.all()
      // Filtrar partidas donde el usuario está en el array de jugadores
      const result = partidas.filter((p: any) => {
        if (!p.jugadores) return false
        try {
          const jugadores = JSON.parse(p.jugadores)
          return jugadores.includes(user_id)
        } catch {
          return false
        }
      })
      return response.status(200).json({
        success: true,
        data: result
      })
    } catch (error: any) {
      return response.status(500).json({
        success: false,
        message: 'Error al listar tus partidas',
        error: error.message
      })
    }
  }

  // Mostrar el estado de una partida específica
  async show({ response, params }: HttpContext) {
    try {
      const partida = await Partida.find(params.id)
      if (!partida) {
        return response.status(404).json({
          success: false,
          message: 'Partida no encontrada.'
        })
      }
      const partidaObj = partida.toJSON ? partida.toJSON() : { ...partida }
      partidaObj.colores = safeParseArray(partidaObj.colores)
      partidaObj.jugadores = safeParseArray(partidaObj.jugadores)
      partidaObj.secuencia = safeParseArray(partidaObj.secuencia)
      return response.status(200).json({
        success: true,
        data: partidaObj
      })
    } catch (error: any) {
      return response.status(500).json({
        success: false,
        message: 'Error al obtener la partida',
        error: error.message
      })
    }
  }

  // Jugar un turno en la partida
  async play({ request, response, params }: HttpContext) {
    const partidaId = params.id
    const { user_id, secuencia, nuevo_color } = request.only(['user_id', 'secuencia', 'nuevo_color'])
    const secuenciaArray = safeParseArrayInput(secuencia);
    console.log('--- JUGAR TURNO ---');
    console.log('user_id:', user_id);
    console.log('secuencia recibida:', secuenciaArray);
    console.log('nuevo_color:', nuevo_color);
    if (!user_id || !Array.isArray(secuenciaArray) || !nuevo_color) {
      return response.status(400).json({
        success: false,
        message: 'Faltan datos: user_id, secuencia o nuevo_color.'
      })
    }
    try {
      const partida = await Partida.find(partidaId)
      if (!partida) {
        return response.status(404).json({
          success: false,
          message: 'Partida no encontrada.'
        })
      }
      if (partida.estado !== 'jugando') {
        return response.status(400).json({
          success: false,
          message: 'La partida no está en curso.'
        })
      }
      // Verificar turno
      if (partida.turno_actual !== user_id) {
        return response.status(403).json({
          success: false,
          message: 'No es tu turno.'
        })
      }
      // Obtener jugadores
      let jugadores: any[] = []
      if (partida.jugadores) {
        jugadores = safeParseArrayInput(partida.jugadores)
      }
      // Obtener secuencia actual
      let secuencia_actual: any[] = []
      if (partida.secuencia) {
        secuencia_actual = safeParseArrayInput(partida.secuencia)
      }
      console.log('secuencia_actual en BD:', secuencia_actual);
      // Validar secuencia
      const esCorrecta = secuenciaArray.length === secuencia_actual.length && secuenciaArray.every((color: any, idx: number) => color === secuencia_actual[idx])
      console.log('esCorrecta:', esCorrecta);
      if (!esCorrecta) {
        // El otro jugador gana
        const otroJugador = jugadores.find((j: any) => j !== user_id)
        partida.estado = 'terminado'
        partida.ganador = otroJugador
        await partida.save()
        const partidaObj = partida.toJSON ? partida.toJSON() : { ...partida }
        partidaObj.colores = safeParseArray(partidaObj.colores)
        partidaObj.jugadores = safeParseArray(partidaObj.jugadores)
        partidaObj.secuencia = safeParseArray(partidaObj.secuencia)
        return response.status(200).json({
          success: false,
          message: 'Secuencia incorrecta. Has perdido.',
          data: partidaObj
        })
      }
      // Agregar el nuevo color
      secuencia_actual.push(nuevo_color)
      partida.secuencia = JSON.stringify(secuencia_actual)
      // Cambiar turno al otro jugador
      const otroJugador = jugadores.find((j: any) => j !== user_id)
      partida.turno_actual = otroJugador
      await partida.save()
      const partidaObj = partida.toJSON ? partida.toJSON() : { ...partida }
      partidaObj.colores = safeParseArray(partidaObj.colores)
      partidaObj.jugadores = safeParseArray(partidaObj.jugadores)
      partidaObj.secuencia = safeParseArray(partidaObj.secuencia)
      return response.status(200).json({
        success: true,
        message: 'Turno exitoso. Secuencia correcta.',
        data: partidaObj
      })
    } catch (error: any) {
      return response.status(500).json({
        success: false,
        message: 'Error al jugar el turno',
        error: error.message
      })
    }
  }

  // Cancelar una partida (solo creador y si está esperando)
  async cancel({ request, response, params }: HttpContext) {
    try {
      const partidaId = params.id
      const user_id = Number(request.input('user_id'))
      if (!user_id) {
        return response.status(400).json({ success: false, message: 'Falta user_id.' })
      }
      const partida = await Partida.find(partidaId)
      if (!partida) {
        return response.status(404).json({ success: false, message: 'Partida no encontrada.' })
      }
      if (partida.creador_id !== user_id) {
        return response.status(403).json({ success: false, message: 'Solo el creador puede cancelar la partida.' })
      }
      if (partida.estado !== 'esperando') {
        return response.status(400).json({ success: false, message: 'Solo se pueden cancelar partidas en estado esperando.' })
      }
      await partida.delete()
      return response.status(200).json({ success: true, message: 'Partida cancelada.' })
    } catch (error: any) {
      return response.status(500).json({ success: false, message: 'Error al cancelar la partida', error: error.message })
    }
  }

  // Marcar derrota por tiempo
  async timeout({ request, response, params }: HttpContext) {
    const partidaId = params.id
    const { user_id } = request.only(['user_id'])
    if (!user_id) {
      return response.status(400).json({
        success: false,
        message: 'Falta user_id.'
      })
    }
    try {
      const partida = await Partida.find(partidaId)
      if (!partida) {
        return response.status(404).json({
          success: false,
          message: 'Partida no encontrada.'
        })
      }
      if (partida.estado !== 'jugando') {
        return response.status(400).json({
          success: false,
          message: 'La partida no está en curso.'
        })
      }
      // Obtener jugadores
      let jugadores: any[] = []
      if (partida.jugadores) {
        jugadores = Array.isArray(partida.jugadores)
          ? partida.jugadores
          : JSON.parse(partida.jugadores)
      }
      // El otro jugador es el ganador
      const otroJugador = jugadores.find((j: any) => j !== user_id)
      partida.estado = 'terminado'
      partida.ganador = otroJugador
      await partida.save()
      return response.status(200).json({
        success: true,
        message: 'Perdiste por tiempo. El otro jugador gana.'
      })
    } catch (error: any) {
      return response.status(500).json({
        success: false,
        message: 'Error al marcar derrota por tiempo',
        error: error.message
      })
    }
  }
}