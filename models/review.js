const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const reviewSchema = new Schema({
    comment: String,
    rating:{
        type:Number,
        min:1,
        max:5
    },
    createdAt:{
        type:Date,
        default:Date.now()

    },
    author:{
        type: Schema.Types.ObjectId,
        ref: "User",
    },
});
// ONE TO MANY >1 listing has many listings> go to listing.js
module.exports = mongoose.model("Review",reviewSchema);