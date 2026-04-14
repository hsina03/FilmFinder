from flask import Flask, request, jsonify
from flask_cors import CORS
import sys
import os

# Configuración para asegurar que Python encuentre el script en la misma carpeta
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

app = Flask(__name__)
CORS(app)  # Habilita la conexión desde la página web

print("⏳ Iniciando servidor... Esto puede tardar un momento mientras se entrena el modelo...")

# ------------------------------------------------------------------
# IMPORTACIÓN DEL MODELO
# ------------------------------------------------------------------
try:
    # Importamos la función del script de recomendación.
    # Al hacer este import, se ejecutará el entrenamiento del modelo (TF-IDF, KMeans, etc.)
    from movie_recommender_kaggle_full import get_recommendations
    print("✅ Modelo cargado y listo.")
except ImportError as e:
    print(f"❌ Error importando el script de recomendación: {e}")
    # Función de respaldo por si falla la importación

    def get_recommendations(title, limit):
        return []


@app.route('/api/recomendar', methods=['POST'])
def recomendar():
    try:
        # Obtener datos del Frontend
        data = request.json
        movie_name = data.get('favorite_movie', '')
        limit = int(data.get('limit', 5))

        print(
            f"🎬 Solicitud recibida: Película='{movie_name}', Cantidad={limit}")

        if not movie_name:
            return jsonify({"error": "No se proporcionó nombre de película"}), 400

        # Llamar a la función de recomendación
        resultados = get_recommendations(movie_name, limit)

        return jsonify({"recommendations": resultados})

    except Exception as e:
        print(f"❌ Error interno: {str(e)}")
        return jsonify({"error": "Ocurrió un error en el servidor."}), 500


if __name__ == '__main__':
    print("-------------------------------------------------------")
    print("🎥 Servidor Film Finder corriendo en: http://localhost:5000")
    print("-------------------------------------------------------")
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
