const express = require("express");
const router = express.Router({mergeParams:true});
const wrapAsync= require("../utils/wrapAsync.js");
const ExpressError= require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const Review= require("../models/review.js");
const { validateReview,isLoggedIn,isReviewAuthor} = require("../middleware.js");


//REVIEWS

const reviewController = require("../controllers/review.js");

// post route
router.post("/",
    isLoggedIn,
    validateReview,wrapAsync(reviewController.createReview));
 
 // DELETE ROUTE FOR REVIEW
 router.delete(
     "/:reviewId",
     isLoggedIn,
     isReviewAuthor,
     wrapAsync(reviewController.destroyReview));
  module.exports=router;