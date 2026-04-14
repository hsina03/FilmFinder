import pandas as pd
import numpy as np
import ast
import json
import time
import joblib
import os
import sys
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.decomposition import TruncatedSVD
from sklearn.preprocessing import MultiLabelBinarizer, StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics.pairwise import cosine_similarity

# Para asegurar que encuentre los CSVs en la misma carpeta que este script
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MOVIES_CSV = os.path.join(BASE_DIR, 'movies_metadata.csv')
KEYWORDS_CSV = os.path.join(BASE_DIR, 'keywords.csv')
ARTIFACTS_PATH = os.path.join(BASE_DIR, 'recommender_kaggle_artifacts.joblib')

# ---------------------- Configuración ----------------------
TFIDF_MAX_FEATURES = 20000
SVD_COMPONENTS = 200
N_CLUSTERS = 300
RANDOM_STATE = 42

# ---------------------- Utilidades de parseo ----------------------


def parse_json_field(s):
    if pd.isna(s):
        return []
    if isinstance(s, list):
        return s
    try:
        parsed = ast.literal_eval(s)
        if isinstance(parsed, list):
            return [d.get('name') for d in parsed if isinstance(d, dict) and 'name' in d]
        return []
    except Exception:
        try:
            parsed = json.loads(s)
            if isinstance(parsed, list):
                return [d.get('name') for d in parsed if isinstance(d, dict) and 'name' in d]
            return []
        except Exception:
            return []


def extract_year(d):
    try:
        if pd.isna(d):
            return 0
        return int(str(d).split('-')[0])
    except Exception:
        return 0


def parse_keywords_field(s):
    if pd.isna(s):
        return []
    try:
        parsed = ast.literal_eval(s)
        if isinstance(parsed, list):
            return [d.get('name') for d in parsed if isinstance(d, dict) and 'name' in d]
        return []
    except Exception:
        try:
            parsed = json.loads(s)
            if isinstance(parsed, list):
                return [d.get('name') for d in parsed if isinstance(d, dict) and 'name' in d]
            return []
        except Exception:
            return []


def get_first_country(s):
    countries = parse_json_field(s)
    if countries and len(countries) > 0:
        return countries[0]
    return "Unknown"

# ---------------------- Carga y Entrenamiento ----------------------


if not os.path.exists(MOVIES_CSV) or not os.path.exists(KEYWORDS_CSV):
    print(f"❌ ERROR: No se encuentran los archivos CSV en {BASE_DIR}")
    df_symbolic = pd.DataFrame()  # Dummy
else:
    print("Leyendo datasets...")
    df_movies = pd.read_csv(MOVIES_CSV, low_memory=False)
    df_keywords = pd.read_csv(KEYWORDS_CSV)

    # Pre-procesamiento
    df_movies['genres_list'] = df_movies['genres'].apply(parse_json_field)
    df_movies['release_year'] = df_movies['release_date'].apply(extract_year)
    df_movies['runtime'] = pd.to_numeric(
        df_movies['runtime'], errors='coerce').fillna(0)
    df_movies['vote_average'] = pd.to_numeric(
        df_movies['vote_average'], errors='coerce').fillna(0)

    if 'production_countries' in df_movies.columns:
        df_movies['country_str'] = df_movies['production_countries'].apply(
            get_first_country)
    else:
        df_movies['country_str'] = "Unknown"

    df_movies['id'] = pd.to_numeric(df_movies['id'], errors='coerce')
    df_keywords['id'] = pd.to_numeric(df_keywords['id'], errors='coerce')
    df_keywords['keywords_list'] = df_keywords['keywords'].apply(
        parse_keywords_field)

    df_merged = pd.merge(
        df_movies, df_keywords[['id', 'keywords_list']], on='id', how='left')
    df_merged['keywords_list'] = df_merged['keywords_list'].apply(
        lambda x: x if isinstance(x, (list, tuple)) else [])

    def combine_tags(genres, keywords):
        tags = []
        if isinstance(genres, (list, tuple)):
            tags.extend([str(g).replace(" ", "_") for g in genres if g])
        if isinstance(keywords, (list, tuple)):
            tags.extend([str(k).replace(" ", "_") for k in keywords if k])
        return tags

    df_merged['tags'] = df_merged.apply(lambda r: combine_tags(
        r['genres_list'], r['keywords_list']), axis=1)
    df_merged['overview'] = df_merged['overview'].fillna("")
    df_merged['text_for_tfidf'] = (df_merged['tags'].apply(lambda L: " ".join(
        L) if isinstance(L, (list, tuple)) else "") + " " + df_merged['overview']).str.strip()

    df_merged = df_merged[~df_merged['title'].isna()].reset_index(drop=True)

    # Construcción de Features
    print("Entrenando vectores (esto tarda unos segundos)...")
    tf = TfidfVectorizer(max_features=TFIDF_MAX_FEATURES,
                         ngram_range=(1, 2), stop_words='english')
    X_text = tf.fit_transform(df_merged['text_for_tfidf'])

    svd = TruncatedSVD(n_components=SVD_COMPONENTS, random_state=RANDOM_STATE)
    X_text_red = svd.fit_transform(X_text)

    mlb = MultiLabelBinarizer(sparse_output=False)
    genres_lists = df_merged['genres_list'].apply(
        lambda x: x if isinstance(x, (list, tuple)) else [])
    X_genre = mlb.fit_transform(genres_lists)

    num_cols = ['runtime', 'release_year', 'vote_average']
    df_num = df_merged.copy()
    for c in num_cols:
        df_num[c] = pd.to_numeric(df_num[c], errors='coerce')
        df_num[c] = df_num[c].fillna(df_num[c].median())
        minv = df_num[c].min()
        maxv = df_num[c].max()
        if maxv - minv == 0:
            df_num[c + '_norm'] = 0.0
        else:
            df_num[c + '_norm'] = (df_num[c] - minv) / (maxv - minv)

    X_num = df_num[[c + '_norm' for c in num_cols]].values
    concat = np.hstack(
        [X_num, X_genre.astype(float), X_text_red.astype(float)])
    scaler = StandardScaler()
    X_all = scaler.fit_transform(concat)

    print("Ejecutando KMeans...")
    kmeans = KMeans(n_clusters=N_CLUSTERS, n_init=10,
                    random_state=RANDOM_STATE)
    kmeans.fit(X_all)
    df_merged['cluster'] = kmeans.predict(X_all)

    # Preparar DF Simbólico
    def prepare_symbolic(df):
        df2 = df.copy()
        for c in ['runtime', 'release_year', 'vote_average']:
            if c + '_norm' not in df2.columns:
                df2[c] = pd.to_numeric(
                    df2[c], errors='coerce').fillna(df2[c].median())
                minv = df2[c].min()
                maxv = df2[c].max()
                if maxv - minv == 0:
                    df2[c + '_norm'] = 0.0
                else:
                    df2[c + '_norm'] = (df2[c] - minv) / (maxv - minv)
        df2['tags'] = df2['tags'].apply(
            lambda x: x if isinstance(x, (list, tuple)) else [])
        df2['main_genre'] = df2['genres_list'].apply(
            lambda gl: gl[0] if isinstance(gl, (list, tuple)) and len(gl) > 0 else None)
        return df2

    df_symbolic = prepare_symbolic(df_merged)
    print("✅ Sistema de recomendación cargado.")

# ---------------------- Lógica de Recomendación ----------------------


def recommend_logic(title, K=10):
    if df_symbolic.empty:
        return []

    candidates = df_symbolic[df_symbolic['title'].str.lower() == title.lower()]
    if len(candidates) == 0:
        candidates = df_symbolic[df_symbolic['title'].str.lower(
        ).str.contains(title.lower())]

    if len(candidates) == 0:
        return []

    idx = candidates.index[0]
    x = X_all[idx:idx+1]
    cluster_label = kmeans.predict(x)[0]

    cand_idx = df_symbolic[df_symbolic['cluster']
                           == cluster_label].index.tolist()
    cand_idx = [i for i in cand_idx if i != idx]

    if len(cand_idx) == 0:
        return []

    sims = cosine_similarity(x, X_all[cand_idx])[0]
    order = sims.argsort()[::-1][:K]
    selected = [cand_idx[i] for i in order]

    return df_symbolic.loc[selected]

# ---------------------- FUNCIÓN PUENTE PARA LA APP ----------------------


def get_recommendations(favorite_movie, limit=5):
    try:
        results_df = recommend_logic(favorite_movie, K=limit)

        if len(results_df) == 0:
            return []

        recommendations = []
        for _, row in results_df.iterrows():

            # CÁLCULO DEL PORCENTAJE
            rating_val = row.get('vote_average', 0)
            percentage = int(rating_val * 10)  # Ej: 7.8 -> 78

            rec = {
                "titulo": row['title'],
                "sinopsis": row['overview'][:200] + "..." if len(str(row['overview'])) > 200 else str(row['overview']),
                "anio": int(row['release_year']) if row['release_year'] else 0,
                "idioma": str(row.get('original_language', 'en')).upper(),
                "pais": str(row.get('country_str', 'Unknown')),
                "duracion": f"{int(row['runtime'])} min",
                "calificacion": f"{percentage}%"  # Nuevo campo
            }
            recommendations.append(rec)

        return recommendations

    except Exception as e:
        print(f"Error en get_recommendations: {e}")
        return []


if __name__ == "__main__":
    pass
