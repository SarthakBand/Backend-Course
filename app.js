const express = require('express');
const app = express();
const morgan = require('morgan');
const rateLimit = require('express-rate-limit')
const helmet = require('helmet')
const mongoSanitize = require('express-mongo-sanitize')
const xss = require('xss-clean')
const hpp = require('hpp')

const AppError = require('./utils/appError')
const errorHandler = require('./controllers/errorController')
const tourRouter = require('./routes/tourRoutes');
const userRouter = require('./routes/userRoutes');
const reviewRouter = require('./routes/reviewRoutes')
//1. GLOBAL MIDDLEWARES

// Set Security HTTP headers
app.use(helmet())

console.log(process.env.NODE_ENV)

// Development Logging 
if (process.env.NODE_ENV === 'development'){
app.use(morgan('dev'));
}

// Limit requests from API
const limiter = rateLimit({
  max : 100,
  windowMs : 60 * 60 * 1000,
  message : 'Too many requests from this IP, please try again in an Hour!'
});
app.use('/api',limiter)

// Body Parser, reading data from body into req.body
app.use(express.json( { limit : '10kb' } ));

// Data Sanitization against NoSQL query injection 
app.use(mongoSanitize())
// Data Sanitization against XSS (Cross-site scripting)
app.use(xss())

// Prevent Parameter Pollution
app.use(hpp( { 
  whitelist : [
    'duration','ratingsQuantity','ratingsAverage','maxGroupSize','difficulty','price'
  ]
}))

// Serving Static files
app.use(express.static(`${__dirname}/public`))

// Test Middleware 
app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  // console.log(req.headers)
  next();
});

//3. ROUTES
app.use('/api/v1/tours',tourRouter)
app.use('/api/v1/users', userRouter)
app.use('/api/v1/reviews',reviewRouter)

app.all('*', (req,res,next)=>{
  // res.status(404).json({
  //   status : 'Fail',
  //   message : `Can't find ${req.originalUrl} on this server !!`
  // })

  // const err = new Error(`Can't find ${req.originalUrl} on this server !!`)
  // err.status = 'fail'
  // err.statusCode = 404


  next(new AppError(`can't find ${req.originalUrl} on this server `, 404));
})

app.use(errorHandler)
module.exports = app;
