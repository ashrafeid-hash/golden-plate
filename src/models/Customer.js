const mongoose = require('mongoose');

const customerSchema = mongoose.Schema({
    name:{
        type: String,
        required: true,
        trim: true
    },
    phone:{
         type: String,
         required: true,
         unique: true,
         trim: true
    }
},{timestamps: true} );

module.exports = mongoose.model("Customer", customerSchema);



