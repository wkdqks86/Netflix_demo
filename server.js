require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL =
  process.env.TMDB_BASE_URL || "https://api.themoviedb.org/3";

if (!TMDB_API_KEY) {
  console.error("오류: .env 파일에 TMDB_API_KEY를 설정해 주세요.");
  process.exit(1);
}

app.use(express.static(__dirname));

app.get("/api/now-playing", async (req, res) => {
  const params = new URLSearchParams({
    api_key: TMDB_API_KEY,
    language: req.query.language || "ko-KR",
    page: req.query.page || "1",
  });

  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/now_playing?${params.toString()}`
    );

    if (!response.ok) {
      return res.status(response.status).json({
        error: "TMDB API 요청에 실패했습니다.",
      });
    }

    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "영화 목록을 불러오지 못했습니다." });
  }
});

app.listen(PORT, () => {
  console.log(`서버 실행: http://localhost:${PORT}`);
});
