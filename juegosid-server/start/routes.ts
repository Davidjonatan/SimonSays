/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import AuthController from '#controllers/auth_controller'
import PartidaController from '#controllers/partida_controller'

router.get('/', async () => {
  return {
    hello: 'world',
  }
})

router.post('/register', [AuthController, 'register'])
router.post('/login', [AuthController, 'login'])
router.post('/partidas', [PartidaController, 'create'])
router.post('/partidas/:id/join', [PartidaController, 'join'])
router.post('/partidas/:id/play', [PartidaController, 'play'])
router.post('/partidas/:id/timeout', [PartidaController, 'timeout'])
router.get('/partidas', [PartidaController, 'list'])
router.get('/partidas/:id', [PartidaController, 'show'])
router.get('/mis-partidas', [PartidaController, 'myGames'])
router.get('/me', [AuthController, 'me'])
