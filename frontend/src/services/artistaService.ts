import api from './api';
import type { ArtistaInfo } from '@/types';

export const artistaService = {
  async getArtistas(): Promise<ArtistaInfo[]> {
    const res = await api.get<ArtistaInfo[]>('/public/artistas');
    return res.data;
  },
};
