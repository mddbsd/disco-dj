import api from './api';
import type { Usuario } from '@/types';

export const usuarioService = {
  async getUsuarios(sucursalId?: number): Promise<Usuario[]> {
    const params = sucursalId ? { sucursalId } : undefined;
    const res = await api.get<Usuario[]>('/usuarios', { params });
    return res.data;
  },

  async createUsuario(data: Partial<Usuario>): Promise<Usuario> {
    const res = await api.post<Usuario>('/usuarios', data);
    return res.data;
  },

  async updateUsuario(
    id: number,
    data: Partial<Usuario>
  ): Promise<Usuario> {
    const res = await api.put<Usuario>(`/usuarios/${id}`, data);
    return res.data;
  },

  async deleteUsuario(id: number): Promise<void> {
    await api.delete(`/usuarios/${id}`);
  },
};
