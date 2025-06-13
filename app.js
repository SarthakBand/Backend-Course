const express = require('express');
const app = express();
const morgan = require('morgan');

const tourRouter = require('./routes/tourRoutes');
const userRouter = require('./routes/userRoutes');

//1. MIDDLEWARES
console.log(process.env.NODE_ENV)
if (process.env.NODE_ENV === 'development'){
app.use(morgan('dev'));
}
app.use(express.json());

app.use((req, res, next) => {
  console.log('Hello from Middleware');
  next();
});

app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();

  next();
});

//3. ROUTES
app.use('/api/v1/tours',tourRouter)
app.use('/api/v1/users', userRouter)

module.exports = app;
