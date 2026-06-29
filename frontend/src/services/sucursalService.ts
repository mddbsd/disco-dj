import api from './api';
import type { Sucursal } from '@/types';

export const sucursalService = {
  async getPublicSucursales(): Promise<Sucursal[]> {
    const res = await api.get<Sucursal[]>('/public/sucursales');
    return res.data;
  },

  async getSucursales(): Promise<Sucursal[]> {
    const res = await api.get<Sucursal[]>('/sucursales');
    return res.data;
  },

  async createSucursal(data: Partial<Sucursal>): Promise<Sucursal> {
    const res = await api.post<Sucursal>('/sucursales', data);
    return res.data;
  },

  async updateSucursal(
    id: number,
    data: Partial<Sucursal>
  ): Promise<Sucursal> {
    const res = await api.put<Sucursal>(`/sucursales/${id}`, data);
    return res.data;
  },

  async deleteSucursal(id: number): Promise<void> {
    await api.delete(`/sucursales/${id}`);
  },
};
