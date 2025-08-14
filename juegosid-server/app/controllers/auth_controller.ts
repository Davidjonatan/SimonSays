import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'supersecreto'

export default class AuthController {

  async login({ request, response }: HttpContext) {
    const { email, password } = request.only(['email', 'password'])

    try {
      const user = await User.findBy('email', email)
      if (!user) {
        return response.status(401).json({
          success: false,
          message: 'Credenciales inválidas'
        })
      }

      const isValidPassword = await hash.verify(user.password, password)
      if (!isValidPassword) {
        return response.status(401).json({
          success: false,
          message: 'Credenciales inválidas'
        })
      }

      const payload = { id: user.id, name: user.name, email: user.email }
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' })

      return response.status(200).json({
        success: true,
        message: 'Login exitoso',
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email
          },
          token: token
        }
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      })
    }
  }

  async logout({ response }: HttpContext) {
    try {
      return response.status(200).json({
        success: true,
        message: 'Logout exitoso'
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      })
    }
  }

  async me({ request, response }: HttpContext) {
    try {
      const token = request.header('Authorization')?.replace('Bearer ', '')
      if (!token) {
        return response.status(401).json({
          success: false,
          message: 'Token no proporcionado'
        })
      }
      let decoded
      try {
        decoded = jwt.verify(token, JWT_SECRET)
      } catch (err) {
        return response.status(401).json({
          success: false,
          message: 'Token inválido o expirado'
        })
      }
      return response.status(200).json({
        success: true,
        data: {
          id: decoded.id,
          name: decoded.name,
          email: decoded.email
        }
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      })
    }
  }

  async register({ request, response }: HttpContext) {
    const { name, email, password } = request.only(['name', 'email', 'password'])
    try {
      // Verificar si el email ya está registrado
      const existingUser = await User.findBy('email', email)
      if (existingUser) {
        return response.status(400).json({
          success: false,
          message: 'El correo ya está registrado'
        })
      }
      // Crear el usuario
      const user = await User.create({ name, email, password })
      const payload = { id: user.id, name: user.name, email: user.email }
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' })
      return response.status(201).json({
        success: true,
        message: 'Usuario registrado exitosamente',
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email
          },
          token: token
        }
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      })
    }
  }
}