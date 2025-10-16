const AppError = require('./../utils/appError');

const handleJWTExpiredError = () => new AppError('Expired token. Please login again !', 401)

const handleJWTError = () => new AppError('Invalid token. Please login again !', 401)

const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path} : ${err.value}`;
  return new AppError(message, 400);
};

const handleDuplicateFieldsDB = (err) =>{
  const value = err.errmsg.match(/(["'])(?:(?=(\\?))\2.)*?\1/)[0];
  console.log(value)
  const message = `Duplicate Field value : ${value} Please use another value`
  return new AppError(message,400)
}

const handleValidationErrorDB = (err) =>{
  const errors = Object.values(err.errors).map(el => el.message)
  const message = ` Invalid Input data. ${errors.join('. ')}`
  return new AppError(message,400)
}
const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack,
  });
};

const sendErrorProd = (err, res) => {
  //Operational, trusted error :  send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  }
  //Programming or other unknown error : don't leak error details to user
  else {
    //Log error
    console.error('Error aala ', err);

    //Send a generic message
    res.status(500).json({
      status: 'error',
      message: 'Something went very wrong',
    });
  }
};

module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res);
  } else if (process.env.NODE_ENV === 'production') {
    let error = Object.assign(err);
  console.log("ERROR NAME 👉", error.name);   // Debug

  if (error.name === 'CastError') {
    console.log("CastError detected!");
    error = handleCastErrorDB(error);
  }

  if (error.code === 11000){
    console.log("Duplicate Fields Error");
    error = handleDuplicateFieldsDB(error);
  }

  if (error.name === 'ValidationError'){
    console.log('Validation Error Occured')
    error = handleValidationErrorDB(error)
  }

  if (error.name === 'JsonWebTokenError'){
    console.log('JsonWebTokenError Error Occured')
    error = handleJWTError()
  }

  if (error.name === 'TokenExpiredError'){
    console.log('TokenExpiredError Error Occured')
    error = handleJWTExpiredError()
  }
    sendErrorProd(error, res);
  }
};
