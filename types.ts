export interface MovieRecommendation {
  titulo: string;
  sinopsis: string;
  anio: number;
  idioma: string;
  pais: string;
  duracion: string;
  calificacion: string; // Campo nuevo
}

export type RecommendationCount = 5 | 10 | 15 | 20;

export interface RecommendationRequest {
  favoriteMovie: string;
  count: RecommendationCount;
}

export interface ServiceResponse {
  recommendations: MovieRecommendation[];
  error?: string;
}