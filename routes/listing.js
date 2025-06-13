const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const {isLoggedIn, isOwner, validateListing} = require("../middleware.js");
const ListingController = require("../controllers/listing.js");
const multer = require("multer");
const {storage} = require("../cloudConfig.js");
const upload = multer({storage});

router.get("/search", wrapAsync(ListingController.search));

router    
  .route("/")
  .get(wrapAsync(ListingController.index))
  .post(
     isLoggedIn,
     upload.single('listing[image]'),
     validateListing
     ,wrapAsync(ListingController.createListing)
    
    )
  // .post( upload.single('listing[image]'),(req,res)=> {
  //   res.send(req.file); 
  // })
  .put(validateListing,
      isLoggedIn,
      isOwner,
      wrapAsync(ListingController.updateListing))
       
         // NEW ROUTE always above show route
router.get("/new",isLoggedIn,ListingController.RenderNewForm)   

router
    .route("/:id")
    .get(wrapAsync(ListingController.showListing))
    .put(
        isLoggedIn,
        isOwner,
        upload.single('listing[image]'),
        validateListing,
        wrapAsync(ListingController.updateListing)
    )
    .delete(
      isLoggedIn,
      isOwner,
      wrapAsync(ListingController.destroyListing));
// Index route
// router.get("/",wrapAsync(ListingController.index)); //to set up ejs set path


        // SHOW ROUTE
// router.get("/:id",wrapAsync(ListingController.showListing ));

// CREATE ROUTE
// router.post(
//     "/",isLoggedIn,validateListing
//     ,wrapAsync(ListingController.createListing)
//   );

           //    JOI CONVERT THE BELOW CODE IN MIDDLEWARE FN WHICH IS ABOVE AS VALIDATE FUNCTION
        // // let result = listingSchema.validate(req.body);
        // console.log(result);
        // if(result.error){
        //     throw new ExpressError(400,result.error);
        // }
        // const newListing= new Listing (req.body.listing);

        // if(!newListing.title){
        //     throw new ExpressError(400,"title is missing");
        // }
        // if(!newListing.description){
        //     throw new ExpressError(400,"description is missing");
        // }
        // if(!newListing.location){
        //     throw new ExpressError(400,"location is missing");
        // } INSTEAD OF THIS BELOW CODE IS WRITTEN USING JOI AN NPM PACKAGE

       
  
// EDIT
router.get("/:id/edit",
    isLoggedIn,
    isOwner,
    wrapAsync(ListingController.RenderEditForm )
  );


//Update Route npm i method-override
// router.put("/:id",validateListing,
//     isLoggedIn,
//     isOwner,
//     wrapAsync(ListingController.updateListing));
  
  //Delete Route
// router.delete("/:id",
//     isLoggedIn,
//     isOwner,
//     wrapAsync(ListingController.destroyListing));

    module.exports = router;