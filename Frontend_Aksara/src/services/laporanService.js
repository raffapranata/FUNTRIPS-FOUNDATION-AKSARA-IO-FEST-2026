import Api from '../api/Api'

export const getLaporanList = () => Api.get('/Laporan')

export const getLaporanById = (id) => Api.get(`/Laporan/${id}`)

export const createLaporan = (payload, config = {}) =>
  Api.post('/Laporan/laporanAdd', payload, config)

export const updateLaporan = (id, payload, config = {}) =>
  Api.put(`/Laporan/${id}`, payload, config)

export const deleteLaporan = (id) => Api.delete(`/Laporan/${id}`)
