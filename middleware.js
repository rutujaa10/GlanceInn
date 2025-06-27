const Listing = require("./models/listing");
const Review = require("./models/review");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema, reviewSchema} = require("./schema.js");

module.exports.isLoggedIn = (req,res,next) => {
    if(!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "you must be logged in to create listing!");
        return res.redirect("/login");
    }
    next();
};

module.exports.saveRedirectUrl = (req,res,next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

module.exports.isOwner = async (req,res,next) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    if(!listing.owner._id.equals(res.locals.currUser._id)) {
        req.flash("error", "you are not the owner of the listing");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

module.exports.validateListing = (req, res, next) => {
    // Create a copy of the request body to modify
    let listingData = { ...req.body.listing };
    
    // Merge otherAmenities into amenities if present
    if (listingData.otherAmenities) {
        // Ensure amenities is an array
        if (!Array.isArray(listingData.amenities)) {
            listingData.amenities = listingData.amenities ? [listingData.amenities] : [];
        }
        // Split otherAmenities by newlines or commas, trim, and filter out empty strings
        let otherAmenitiesArr = listingData.otherAmenities
            .split(/\n|,/)
            .map(a => a.trim())
            .filter(a => a.length > 0);
        listingData.amenities = [...listingData.amenities, ...otherAmenitiesArr];
        delete listingData.otherAmenities;
    }
    
    // If there's a file upload, add it to the validation data
    if (req.file) {
        listingData.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    } else if (req.method === 'PUT') {
        // For PUT requests (edits), if no new file is uploaded
        if (req.body.listing.image) {
            // Keep existing image data if it exists
            listingData.image = {
                url: req.body.listing.image.url || "",
                filename: req.body.listing.image.filename || ""
            };
        } else {
            // If no image data is provided, set it to null
            listingData.image = null;
        }
    }
    
    let { error } = listingSchema.validate({ listing: listingData });
    
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        // Overwrite req.body.listing with the merged/cleaned data for downstream use
        req.body.listing = listingData;
        next();
    }
};

module.exports.validateReview = (req,res,next) => {
    let {error} = reviewSchema.validate(req.body);
    
    if(error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};

module.exports.isReviewAuthor = async (req,res,next) => {
    let {id, reviewId } = req.params;
    let review = await Review.findById(reviewId );
    if(!review.author.equals(res.locals.currUser._id)) {
        req.flash("error", "you are not author of the review");
       return res.redirect(`/listings/${id}`);
    }
    next();
};


    // listing is getting deleted not updated from outside user
    // WHILE CREATING REVIEW
    //Review validation failed: author: Cast to date failed for value "new ObjectId('67e8d62ff4d247348da6725a')" (type ObjectId) at path "author"
    // add
    // 1] multiple photos with size
    // const Listing = require("./models/listing");
    // const ExpressError= require("./utils/ExpressError.js");
    // const {listingSchema,reviewSchema} = require ("./schema.js");
    
    // module.exports.isLoggedIn = (req,res,next) =>{
    //     if(!req.isAuthenticated()){
    //         req.session.redirectUrl = req.originalUrl;
    //         req.flash("error", "you must be logged in to create listing!");
    //         return res.redirect("/login");
    //     }
    //     next();
    // };
    
    // module.exports.saveRedirectUrl = (req,res,next) => {
    //     if (req.session.redirectUrl){
    //         res.locals.redirectUrl = req.session.redirectUrl;
    //     }
    //     next();
    // };
    
    // module.exports.isOwner = async (req,res,next)=>{
    //     let { id } = req.params;
    //         let listing = await Listing.findById(id);
    //         if(!listing.owner._id.equals(res.locals.currUser._id)){
    //             req.flash("error","you are not the owner of the listing");
    //             res.redirect(`/listings/${id}`);
    //         }
    //         next();
    //     };
    
    //     module.exports.validateListing = (req,res,next)=>{
    //         let {error} = listingSchema.validate(req.body);
           
    //         if(error){
    //             let errMsg = error.details.map((el)=>el.message).join(",")
    //             throw new ExpressError(400,errMsg);
    //         } else{
    //             next();
    //         }
    //     };
    
    //     module.exports.validateReview = (req,res,next)=>{
    //         let {error} = reviewSchema.validate(req.body);
           
    //         if(error){
    //             let errMsg = error.details.map((el)=>el.message).join(",")
    //             throw new ExpressError(400,errMsg);
    //         } else{
    //             next();
    //         }
    //     }
    
    
    //     // listing is getting deleted not updated from outside user
    //     // WHILE CREATING REVIEW
    //     //Review validation failed: author: Cast to date failed for value "new ObjectId('67e8d62ff4d247348da6725a')" (type ObjectId) at path "author"
    //     // add
    //     // 1] multiple photos with size
    