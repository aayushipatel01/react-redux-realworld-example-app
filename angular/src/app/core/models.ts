export interface User {
  email: string;
  token: string;
  username: string;
  bio?: string | null;
  image?: string | null;
}

export interface UserResponse {
  user: User;
}

export interface ErrorResponse {
  errors: { [key: string]: string[] };
}
