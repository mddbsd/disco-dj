export type Rol = 'ADMIN' | 'DISQUERO' | 'VENDEDOR' | 'CLIENTE';

export interface Usuario {
  id: number;
  username: string;
  email: string;
  nombre: string;
  apellido: string;
  rol: Rol;
  sucursalId?: number;
  activo: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  username: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  usuario: Usuario;
}

export interface Sucursal {
  id: number;
  nombre: string;
  direccion: string;
  telefono: string;
  email: string;
  activo: boolean;
}

export interface Disco {
  id: number;
  titulo: string;
  artista: { id: number; nombre: string };
  genero: { id: number; nombre: string };
  anioLanzamiento: number;
  precioVenta: number;
  caratulaUrl: string;
  activo: boolean;
}

export interface Inventario {
  id: number;
  discoId: number;
  discoTitulo: string;
  sucursalId: number;
  sucursalNombre: string;
  cantidad: number;
}

export interface ArtistaInfo {
  id: number;
  nombre: string;
}

export interface GeneroInfo {
  id: number;
  nombre: string;
}
