const fs = require('fs');
const dotenv = require('dotenv')
const mongoose = require('mongoose')
const Tour = require('./../../models/tourModel');
const { dirname } = require('path');

dotenv.config({path:'./config.env'})

const DB = process.env.DATABASE.replace('<PASSWORD>',process.env.DATABASE_PASSWORD); 

mongoose.connect(DB, {
    useNewUrlParser: true,
    useCreateIndex : true,
    useFindAndModify : false
}).then(con =>console.log("DB connection succesful"));


// Read JSON file 
const tours = JSON.parse(fs.readFileSync(`${__dirname}/tours-simple.json`, 'utf-8'));

//Import Data into DB
const importData = async () =>{
    try{
        await Tour.create(tours);
        console.log("Data Loaded successfully")
    }catch (err) {
        console.log(err)
    }
    process.exit();
}

//Delete All Data from DB
const deleteData = async () =>{
    try{
        await Tour.deleteMany();
        console.log("Data deleted successfully")
    }catch (err) {
        console.log(err)
    }
    process.exit();
}

if ( process.argv[2] === '--import'){
    importData();
}else if ( process.argv[2] === '--delete'){
    deleteData();
}

console.log(process.argv)