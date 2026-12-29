import passport from 'passport'

export const passportCall = (strategy) => (req, res, next) => {
  passport.authenticate(strategy, { session: false }, (err, user, info, status) => {
    if (err) {
      if (err.code === 11000) {
        return res.status(409).json({
          status: 'error',
          message: 'El email ya está registrado'
        })
      }

      if (err.name === 'ValidationError') {
        return res.status(400).json({
          status: 'error',
          message: err.message
        })
      }

      console.error(`Error en estrategia Passport (${strategy}):`, err)
      return res.status(500).json({
        status: 'error',
        message: 'Error interno del servidor'
      })
    }

    if (!user) {
      if (
        info?.name === 'JsonWebTokenError' ||
        info?.name === 'TokenExpiredError' ||
        info?.name === 'NotBeforeError'
      ) {
        return res.status(401).json({
          status: 'error',
          message: 'Token inválido o expirado'
        })
      }

      const statusCode =
        info?.statusCode || (typeof status === 'number' ? status : 401)
      const message =
        info?.message === 'No auth token'
          ? 'No autenticado'
          : info?.message || 'No autenticado'

      return res.status(statusCode).json({
        status: 'error',
        message
      })
    }

    req.user = user
    return next()
  })(req, res, next)
}
