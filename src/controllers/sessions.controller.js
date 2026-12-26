export const getSessionStatus = (req, res) => {
  return res.status(200).json({
    status: 'success',
    message: 'Módulo de sesiones inicializado (autenticación pendiente)'
  })
}

export const register = (req, res) => {
  return res.status(501).json({
    status: 'error',
    message: 'Registro pendiente de implementación'
  })
}

export const login = (req, res) => {
  return res.status(501).json({
    status: 'error',
    message: 'Login pendiente de implementación'
  })
}
