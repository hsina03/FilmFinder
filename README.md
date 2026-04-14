# Film Finder

> *"Descubre tu próxima obra maestra."*

A full-stack movie recommendation system with a classic cinema UI.
Powered by a real machine learning pipeline — not a static database, not a simple API call.

**Live demo →** `[your-url.vercel.app]` *(update after deploy)*

---

## How it works

The backend trains a recommendation model on the **TMDB dataset** (~45,000 movies).
When you enter a favorite film, the system:

1. Builds a feature vector combining **TF-IDF on plot + keywords**, **genre encoding**, and **numerical metadata** (runtime, year, rating)
2. Reduces dimensionality with **Truncated SVD** (200 components)
3. Groups all movies into **300 clusters using K-Means**
4. Finds the input movie's cluster, then ranks candidates by **cosine similarity**
5. Returns the top N most similar films

```
User input: "The Dark Knight"
      ↓
Feature vector (TF-IDF + SVD + genre + metadata)
      ↓
K-Means → find cluster
      ↓
Cosine similarity within cluster
      ↓
Top N recommendations
```

---

## Architecture

```
FilmFinder/
├── components/
│   ├── Curtains.tsx              ← theater curtains decoration
│   ├── FilmStripDecoration.tsx   ← film strip UI element
│   └── MovieCard.tsx             ← recommendation card
├── services/
│   └── geminiService.ts          ← API client (connects to Python backend)
├── backend/
│   ├── app.py                    ← Flask REST API
│   ├── movie_recommender_kaggle_full.py  ← ML pipeline
│   └── requirements.txt
├── App.tsx
└── types.ts
```

---

## ML Pipeline

| Step | Tool | Detail |
|---|---|---|
| Text features | `TfidfVectorizer` | Plot + keywords, 20k features, bigrams |
| Dimensionality reduction | `TruncatedSVD` | 200 components |
| Genre encoding | `MultiLabelBinarizer` | One-hot genre tags |
| Numerical features | Manual normalization | Runtime, release year, vote average |
| Clustering | `KMeans` | 300 clusters |
| Similarity ranking | `cosine_similarity` | Within cluster, at query time |
| Serialization | `joblib` | Trained artifacts saved to avoid retraining |

**Dataset:** [TMDB Movies Dataset](https://www.kaggle.com/datasets/rounakbanik/the-movies-dataset) — ~45,000 movies

---

## Tech Stack

### Frontend

| | |
|---|---|
| Framework | React 18 + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Fonts | Cinzel · Playfair Display · Roboto |

### Backend

| | |
|---|---|
| Language | Python 3 |
| API server | Flask + Flask-CORS |
| ML | scikit-learn — TF-IDF, SVD, KMeans, cosine_similarity |
| Data | pandas · numpy |
| Serialization | joblib |

---

## Run Locally

### Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```

The model trains automatically on first run (~30 seconds). Server runs on `http://localhost:5000`.

> The dataset files (`movies_metadata.csv`, `keywords.csv`) are not included in this repo due to size.
> Download them from [Kaggle](https://www.kaggle.com/datasets/rounakbanik/the-movies-dataset) and place them inside `/backend`.

### Frontend

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Make sure the backend is running first.

Create a `.env.local` file in the root with your Gemini API key (only needed if running without the Python backend):

```
VITE_GEMINI_API_KEY=your_key_here
```

---

## API

### `POST /api/recomendar`

Request:

```json
{
  "favorite_movie": "The Dark Knight",
  "limit": 5
}
```

Response:

```json
{
  "recommendations": [
    {
      "titulo": "Batman Begins",
      "sinopsis": "A young Bruce Wayne travels to the East to seek training...",
      "anio": 2005,
      "idioma": "EN",
      "pais": "United States of America",
      "duracion": "140 min",
      "calificacion": "75%"
    }
  ]
}
```

---

## What I Learned

- Building an end-to-end ML pipeline from raw CSV data to a working REST API
- **Feature engineering** on heterogeneous data — combining text (TF-IDF), categorical (genre encoding), and numerical features into a single matrix
- **Dimensionality reduction** with Truncated SVD to make cosine similarity feasible at scale (~45k movies)
- **Unsupervised clustering** with K-Means to partition the search space before similarity ranking
- Connecting a Python backend to a React frontend via REST (Flask + CORS)
- Serializing trained ML artifacts with `joblib` to avoid retraining on every server restart

---

<sub>Nadia López · UACJ Software Engineering · [@hsina03](https://github.com/hsina03)</sub>
