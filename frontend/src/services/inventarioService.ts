import api from './api';
import type { Inventario } from '@/types';

export interface InventarioRequest {
  discoId: number;
  sucursalId: number;
  cantidad: number;
}

export const inventarioService = {
  async getInventario(params?: { discoId?: number; sucursalId?: number }): Promise<Inventario[]> {
    const res = await api.get<Inventario[]>('/inventario', { params });
    return res.data;
  },

  async createOrUpdate(data: InventarioRequest): Promise<Inventario> {
    const res = await api.post<Inventario>('/inventario', data);
    return res.data;
  },

  async update(id: number, data: InventarioRequest): Promise<Inventario> {
    const res = await api.put<Inventario>(`/inventario/${id}`, data);
    return res.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/inventario/${id}`);
  },
};
