// Express uygulamasının yapılandırıldığı dosya
const express = require('express');

const logger = require('./middlewares/logger');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');
const routes = require('./routes');

const app = express();

// Gelen JSON gövdesini (body) okuyabilmek için
app.use(express.json());

// Temel middleware: tüm istekleri kayıt altına alır (method, endpoint, zaman damgası)
app.use(logger);

// Tüm route'lar
app.use('/', routes);

// Tanımsız endpoint'ler için 404
app.use(notFound);

// Merkezi hata yönetimi
app.use(errorHandler);

module.exports = app;
