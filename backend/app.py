from flask import Flask, request, jsonify
from flask_cors import CORS
import sys
import os
import urllib.request

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

app = Flask(__name__)
CORS(app)

# ─────────────────────────────────────────────
# IDs de Google Drive
# ─────────────────────────────────────────────
DRIVE_FILES = {
    'movies_metadata.csv': '1_uTwy8xqv6uTxydS9tRZm8zuDcEk5KHT',
    'keywords.csv':        '1L9hLQ1fxvL2FoJgvWcDBOP6cNCNQnPPr',
}

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def download_from_drive(filename, file_id):
    dest = os.path.join(BASE_DIR, filename)
    if os.path.exists(dest):
        print(f" {filename} ya existe, no se descarga.")
        return
    url = f"https://drive.google.com/uc?export=download&id={file_id}&confirm=t"
    print(f"⬇  Descargando {filename} desde Google Drive...")
    urllib.request.urlretrieve(url, dest)
    print(f" {filename} descargado correctamente.")


# ─────────────────────────────────────────────
# Descargar CSVs si no existen
# ─────────────────────────────────────────────
for fname, fid in DRIVE_FILES.items():
    try:
        download_from_drive(fname, fid)
    except Exception as e:
        print(f" Error descargando {fname}: {e}")

# ─────────────────────────────────────────────
# Cargar modelo
# ─────────────────────────────────────────────
print("⏳ Iniciando servidor... Entrenando modelo...")

try:
    from movie_recommender_kaggle_full import get_recommendations
    print(" Modelo cargado y listo.")
except ImportError as e:
    print(f" Error importando el modelo: {e}")

    def get_recommendations(title, limit):
        return []


@app.route('/api/recomendar', methods=['POST'])
def recomendar():
    try:
        data = request.json
        movie_name = data.get('favorite_movie', '')
        limit = int(data.get('limit', 5))

        print(f" Solicitud: Película='{movie_name}', Cantidad={limit}")

        if not movie_name:
            return jsonify({"error": "No se proporcionó nombre de película"}), 400

        resultados = get_recommendations(movie_name, limit)
        return jsonify({"recommendations": resultados})

    except Exception as e:
        print(f" Error interno: {str(e)}")
        return jsonify({"error": "Ocurrió un error en el servidor."}), 500


@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok"}), 200


if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    print(f" Servidor corriendo en puerto {port}")
    app.run(host="0.0.0.0", port=port, debug=False)
