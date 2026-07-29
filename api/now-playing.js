module.exports = async (req, res) => {
  const TMDB_API_KEY = process.env.TMDB_API_KEY;
  const TMDB_BASE_URL =
    process.env.TMDB_BASE_URL || "https://api.themoviedb.org/3";

  if (!TMDB_API_KEY) {
    return res.status(500).json({
      error: "TMDB_API_KEY 환경변수가 설정되지 않았습니다.",
    });
  }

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
    return res.status(200).json(data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      error: "영화 목록을 불러오지 못했습니다.",
    });
  }
};
