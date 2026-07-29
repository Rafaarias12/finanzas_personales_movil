export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  nombre: string;
  nombreUsuario: string;
  correo: string;
  password: string;
}

export interface GoogleRegisterRequest {
  idToken: string;
}
