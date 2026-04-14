from flask import Flask, request, jsonify
from flask_cors import CORS
import sys
import os
import urllib.request

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

app = Flask(__name__)
CORS(app)

DRIVE_FILES = {
    'movies_metadata.csv': '1_uTwy8xqv6uTxydS9tRZm8zuDcEk5KHT',
    'keywords.csv':        '1L9hLQ1fxvL2FoJgvWcDBOP6cNCNQnPPr',
}

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def download_from_drive(filename, file_id):
    dest = os.path.join(BASE_DIR, filename)
    if os.path.exists(dest):
        print(f"✅ {filename} ya existe, no se descarga.")
        return
    url = "https://drive.google.com/uc?export=download&id=" + file_id + "&confirm=t"
