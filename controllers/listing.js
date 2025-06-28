const Listing = require("../models/listing");
const mbxgeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxgeocoding({ accessToken : mapToken });

module.exports.index = async (req,res) => {
   const { category } = req.query;
   let query = {};
   
   if (category) {
       // Use case-insensitive regex for category matching
       query.category = new RegExp(`^${category}$`, 'i');
   }
   
   const allListings = await Listing.find(query);
   res.render("listings/index.ejs", { allListings, category });
};

module.exports.search = async (req, res) => {
    const { searchQuery } = req.query;
    if (!searchQuery) {
        return res.redirect("/listings");
    }
    
    const searchRegex = new RegExp(searchQuery, 'i');
    const allListings = await Listing.find({
        $or: [
            { title: searchRegex },
            { description: searchRegex },
            { location: searchRegex },
            { country: searchRegex }
        ]
    });
    
    res.render("listings/index.ejs", { allListings });
};

module.exports.RenderNewForm=(req,res)=>{
   res.render("listings/new.ejs");
}

module.exports.showListing =async (req,res)=>{
   let { id } =  req.params;
   // console.log(req.body);
   // to remove whitespace
   id = id.trim();
  const listing =  await Listing.findById(id)
 //  .populate("reviews")
 // nested populate
 .populate({ path:"reviews",
   populate:{
     path: "author",
   },
   })
  .populate("owner");
  if(!listing){
   req.flash("error","Listing does not exists");
   res.redirect("/listings");
  }
  // If owner is not populated, try to populate it
  if (!listing.owner || !listing.owner.username) {
    await listing.populate("owner");
  }
  console.log(listing);
  res.render("listings/show.ejs",{ listing });
}


module.exports.createListing = async (req,res,next) => {
   //    let{title,description,image,price,country,location}= req.body;
   //       let listing = req.body.listing;
   //       console.log(listing); 
   let response = await geocodingClient.forwardGeocode({
    query: req.body.listing.location,
    limit: 2,
  })
    .send();
    // console.log(response.body.features[0].geometry);
    // res.send("done");

    let url = req.file.path;
    let filename = req.file.filename;
    
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = { url, filename };
    newListing.geometry = response.body.features[0].geometry;
    
    if(req.file) {
        newListing.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    }

    newListing.geometry = response.body.features[0].geometry;
   
    let savedListings = await newListing.save();
    console.log(savedListings);
    req.flash("success", "new listing created");
    res.redirect("/listings");
};

module.exports.RenderEditForm =  async (req, res) => {
    let { id } = req.params;
    id = id.trim();
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing does not exists");
        res.redirect("/listings");
       }

       let originalImageUrl = listing.image.url;
       originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250")
    res.render("listings/edit.ejs", { listing ,originalImageUrl});
  }

  module.exports.updateListing = async (req, res) => {
    if (!req.body.listing) {
        throw new ExpressError(400, "Send valid data for listing");
    }

    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }

    // Normalize the category (from slug to proper label)
    const categoryMap = {
        'rooms': 'Rooms',
        'iconic-cities': 'Iconic Cities',
        'mountains': 'Mountains',
        'castle': 'Castles',
        'boats': 'Boat',
        'ski-in-out': 'Ski-in/out',
        'apartment': 'Apartment',
        'new': 'New',
        'woodlands': 'Woodlands',
        'lake': 'Lake',
        'amazing-pools': 'Amazing Pools',
        'cabins': 'Cabins',
        'camping': 'Camping',
        'farm': 'Farm',
        'arctic': 'Arctic',
        'beach': 'Beach',
        'countryside': 'Countryside',
        'bed-and-breakfasts': 'Bed & Breakfasts',
        'campsite': 'Campsite',
        'historical-homes': 'Historical Homes'
    };
    const updatedData = { ...req.body.listing };

    // If no new file uploaded, preserve original image
    if (!req.file) {
        delete updatedData.image;  // Prevent overwriting existing image
    }

    // Apply updates (except image)
    Object.assign(listing, updatedData);

    // If new file uploaded, replace image
    if (req.file) {
        listing.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    }

    await listing.save();

    req.flash("success", "Listing updated");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success","listing deleted");
    res.redirect("/listings");
  };