import Api from '../api/Api'

export const registerAccount = (payload) => Api.post('/Auth/register', payload)

export const saveWargaData = (payload) => Api.post('/Auth/datawarga', payload)

export const loginAccount = (payload) => Api.post('/Auth/login', payload)

export const resetPassword = (payload) => Api.post('/Auth/reset-password', payload)

export const deleteAccount = (payload) => Api.post('/Auth/delete-account', payload)
