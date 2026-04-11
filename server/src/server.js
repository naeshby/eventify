const app = require('./app');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  logger.info(`SmartStamp server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
});
