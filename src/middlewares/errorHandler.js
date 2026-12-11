// Merkezi hata yönetimi middleware'i
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Bozuk JSON gövdesi (express.json() hatası)
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Geçersiz JSON formatı. Lütfen istek gövdesini kontrol edin.'
    });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode === 500) console.error(err);

  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'Sunucu hatası oluştu.' : err.message,
    ...(err.details ? { errors: err.details } : {})
  });
};

module.exports = errorHandler;
