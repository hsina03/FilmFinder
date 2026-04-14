import { GoogleGenAI, Type, Schema } from "@google/genai";
import { MovieRecommendation, RecommendationCount } from "../types";

// ==================================================================================
// CONFIGURACIÓN DEL SISTEMA
// ==================================================================================
// Cambia esto a TRUE cuando tengas tu backend de Python corriendo.
const USE_LOCAL_BACKEND = true;

// La URL de tu servidor Python (ejemplo con Flask o Django)
const LOCAL_API_URL = 'http://localhost:5000/api/recomendar';
// ==================================================================================

// Definimos el esquema fuera de la función para reutilizarlo si se usa Gemini
const recommendationSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      titulo: { type: Type.STRING },
      sinopsis: { type: Type.STRING },
      anio: { type: Type.INTEGER },
      idioma: { type: Type.STRING },
      pais: { type: Type.STRING },
      duracion: { type: Type.STRING },
    },
    required: ["titulo", "sinopsis", "anio", "idioma", "pais", "duracion"],
  },
};

export const getRecommendations = async (
  movieName: string,
  count: RecommendationCount
): Promise<MovieRecommendation[]> => {

  // ---------------------------------------------------------
  // OPCIÓN A: CONECTAR CON TU CÓDIGO (BACKEND LOCAL)
  // ---------------------------------------------------------
  if (USE_LOCAL_BACKEND) {
    try {
      console.log(`🎞️ Film Finder: Solicitando ${count} recomendaciones para "${movieName}" al sistema local...`);

      const response = await fetch(LOCAL_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          favorite_movie: movieName,
          limit: count
        }),
      });

      if (!response.ok) {
        throw new Error(`Error del servidor: ${response.statusText}`);
      }

      const data = await response.json();
      // Asegúrate de que tu backend devuelva el array bajo la propiedad "recommendations" o directamente el array.
      return data.recommendations || data;

    } catch (error) {
      console.error("Error de conexión con el backend local:", error);
      throw error;
    }
  }

  // ---------------------------------------------------------
  // OPCIÓN B: SIMULACIÓN CON IA (GOOGLE GEMINI) - SOLO SI NO USAS LOCAL
  // ---------------------------------------------------------

  // Acceso seguro a la variable de entorno para evitar crasheos en el navegador
  let apiKey = '';
  try {
    // Verificamos si process está definido antes de acceder (seguridad para navegador)
    if (typeof process !== 'undefined' && process.env) {
      apiKey = process.env.API_KEY || '';
    }
  } catch (e) {
    console.warn("No se pudo leer process.env (esperado en navegador).");
  }

  if (!apiKey) {
    console.warn("⚠️ API Key no encontrada y Backend Local desactivado. Usando datos de prueba.");
    return Array(count).fill({
      titulo: "The Godfather (Mock)",
      sinopsis: "Esta es una respuesta simulada porque no se detectó ni API Key ni Backend Local.",
      anio: 1972,
      idioma: "English",
      pais: "USA",
      duracion: "2h 55m"
    });
  }

  try {
    // Inicializamos la IA solo si llegamos a este punto
    const ai = new GoogleGenAI({ apiKey: apiKey });
    const model = "gemini-2.5-flash";
    const prompt = `
      Actúa como el sistema "Film Finder".
      El usuario tiene como película favorita: "${movieName}".
      Genera exactamente ${count} recomendaciones de películas similares (mismo género, director, estilo).
      
      IMPORTANTE:
      1. Las películas recomendadas deben existir realmente.
      2. La sinopsis debe ser breve.
      3. El idioma indicado debe ser el original de la película.
      
      Devuelve solo un array JSON.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: recommendationSchema,
        temperature: 0.7,
      },
    });

    const jsonText = response.text;
    if (!jsonText) return [];

    return JSON.parse(jsonText) as MovieRecommendation[];

  } catch (error) {
    console.error("Error obteniendo recomendaciones de IA:", error);
    throw new Error("No se pudieron obtener las recomendaciones. Verifica la conexión.");
  }
};