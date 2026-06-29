import api from './api';
import type { Disco } from '@/types';

export interface DiscoCreateData {
  titulo: string;
  artistaId: number;
  generoId: number;
  anioLanzamiento?: number;
  precioVenta: number;
  caratulaUrl?: string;
}

export const discoService = {
  async getPublicDiscos(params?: Record<string, string>): Promise<Disco[]> {
    const res = await api.get<Disco[]>('/public/discos', { params });
    return res.data;
  },

  async getAdminDiscos(incluirInactivos = true): Promise<Disco[]> {
    const res = await api.get<Disco[]>('/discos', {
      params: { incluirInactivos },
    });
    return res.data;
  },

  async getDiscoById(id: number): Promise<Disco> {
    const res = await api.get<Disco>(`/discos/${id}`);
    return res.data;
  },

  async getPublicDiscoById(id: number): Promise<Disco> {
    const res = await api.get<Disco>(`/public/discos/${id}`);
    return res.data;
  },

  async createDisco(data: DiscoCreateData): Promise<Disco> {
    const res = await api.post<Disco>('/discos', data);
    return res.data;
  },

  async updateDisco(id: number, data: Partial<DiscoCreateData>): Promise<Disco> {
    const res = await api.put<Disco>(`/discos/${id}`, data);
    return res.data;
  },

  async deleteDisco(id: number): Promise<void> {
    await api.delete(`/discos/${id}`);
  },
};
