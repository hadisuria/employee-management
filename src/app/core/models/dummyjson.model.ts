export interface LoginDummyResponse {
    accessToken: string;
    refreshToken: string;
    id: number;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    gender: string;
    image: string;
}

export interface Product {
  id: number;
  title: string;
  price: number;
}

export interface ProductListResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}