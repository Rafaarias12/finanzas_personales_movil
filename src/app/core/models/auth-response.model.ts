import { User } from './user.model';

export interface LoginResponse {
  accessToken: string;
  user: User;
}

export interface RegisterResponse {
  message: string;
}

export interface GoogleConfigResponse {
  clientId: string;
}
