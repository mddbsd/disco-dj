import api from './api';
import type { GeneroInfo } from '@/types';

export const generoService = {
  async getGeneros(): Promise<GeneroInfo[]> {
    const res = await api.get<GeneroInfo[]>('/public/generos');
    return res.data;
  },
};
