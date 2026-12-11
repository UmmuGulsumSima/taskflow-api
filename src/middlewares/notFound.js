// Tanımlı olmayan endpoint'ler için 404 yanıtı
const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint bulunamadı: ${req.method} ${req.originalUrl}`
  });
};

module.exports = notFound;
