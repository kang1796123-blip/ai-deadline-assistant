// 사이트가 AI 추출을 쓸 수 있는지만 알려준다. 키 값은 절대 내보내지 않는다.
module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ ai: Boolean(process.env.GEMINI_API_KEY) });
};
