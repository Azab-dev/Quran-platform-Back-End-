export interface IUser {
  _id?: string;
  name: string;
  email: string;
  password: string;
  role: 'student' | 'admin';
  points: number;
  avatar?: string;
  grade?: string;
  dateOfBirth?: Date;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUserResponse {
  _id: string;
  name: string;
  email: string;
  role: string;
  points: number;
  avatar?: string;
  grade?: string;
  dateOfBirth?: Date;
}

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface IRegisterRequest {
  name: string;
  email: string;
  password: string;
  grade?: string;
}

