const API_KEY = "43d1a98d0493503cd8ada971977e8431";
const API_URL = "https://api.themoviedb.org/3/movie/now_playing";
const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";
const BACKDROP_BASE = "https://image.tmdb.org/t/p/original";

const movieListEl = document.getElementById("movie-list");
const statusEl = document.getElementById("status");
const heroEl = document.getElementById("hero");
const heroBackdrop = document.getElementById("hero-backdrop");
const heroTitle = document.getElementById("hero-title");
const heroOverview = document.getElementById("hero-overview");
const header = document.querySelector(".header");

function posterUrl(path) {
  if (!path) return null;
  return `${IMAGE_BASE}${path}`;
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("row__status--error", isError);
  statusEl.hidden = !message;
}

function formatReleaseDate(isoDate) {
  if (!isoDate) return "개봉일 미정";
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y) return "개봉일 미정";
  return `${y}. ${m}. ${d}.`;
}

function createMovieCard(movie) {
  const article = document.createElement("article");
  article.className = "card";
  article.tabIndex = 0;
  article.setAttribute("role", "button");
  article.setAttribute(
    "aria-label",
    `${movie.title}${movie.release_date ? `, 개봉 ${formatReleaseDate(movie.release_date)}` : ""}`
  );

  const poster = document.createElement("div");
  poster.className = "card__poster";

  const img = document.createElement("img");
  img.className = "card__img";
  img.alt = `${movie.title} 포스터`;
  img.loading = "lazy";

  const url = posterUrl(movie.poster_path);
  if (url) {
    img.src = url;
  } else {
    img.classList.add("card__img--placeholder");
    img.alt = "포스터 없음";
  }

  poster.appendChild(img);

  const info = document.createElement("div");
  info.className = "card__info";

  const title = document.createElement("h3");
  title.className = "card__title";
  title.textContent = movie.title;

  const date = document.createElement("p");
  date.className = "card__date";
  date.textContent = formatReleaseDate(movie.release_date);

  info.appendChild(title);
  info.appendChild(date);

  article.appendChild(poster);
  article.appendChild(info);

  const selectHero = () => updateHero(movie);
  article.addEventListener("click", selectHero);
  article.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectHero();
    }
  });

  return article;
}

function updateHero(movie) {
  heroEl.hidden = false;
  heroTitle.textContent = movie.title;
  heroOverview.textContent = movie.overview || "줄거리 정보가 없습니다.";

  if (movie.backdrop_path) {
    heroBackdrop.style.backgroundImage = `url(${BACKDROP_BASE}${movie.backdrop_path})`;
  } else if (movie.poster_path) {
    heroBackdrop.style.backgroundImage = `url(${posterUrl(movie.poster_path)})`;
  } else {
    heroBackdrop.style.backgroundImage = "none";
  }

  heroEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

async function loadNowPlaying() {
  setStatus("영화를 불러오는 중…");

  const params = new URLSearchParams({
    api_key: API_KEY,
    language: "ko-KR",
    page: "1",
  });

  try {
    const response = await fetch(`${API_URL}?${params.toString()}`);

    if (!response.ok) {
      throw new Error(`API 오류 (${response.status})`);
    }

    const data = await response.json();
    const movies = data.results || [];

    if (movies.length === 0) {
      setStatus("표시할 영화가 없습니다.");
      return;
    }

    setStatus("");
    statusEl.hidden = true;
    movieListEl.replaceChildren();

    movies.forEach((movie) => {
      movieListEl.appendChild(createMovieCard(movie));
    });

    updateHero(movies[0]);
  } catch (err) {
    console.error(err);
    setStatus(
      "영화를 불러오지 못했습니다. API 키와 네트워크 연결을 확인해 주세요.",
      true
    );
  }
}

window.addEventListener("scroll", () => {
  header.classList.toggle("header--scrolled", window.scrollY > 40);
});

loadNowPlaying();
