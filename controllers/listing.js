const Listing = require("../models/listing");
const mbxgeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxgeocoding({ accessToken: mapToken });

module.exports.index = async (req, res) => {
    const { category } = req.query;
    let query = {};

    if (category) {
        query.category = new RegExp(`^${category}$`, 'i'); // case-insensitive match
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

module.exports.RenderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    id = id.trim();

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: { path: "author" }
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing does not exist");
        return res.redirect("/listings");
    }

    if (!listing.owner || !listing.owner.username) {
        await listing.populate("owner");
    }

    console.log(listing);
    res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res, next) => {
    const response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 2,
    }).send();

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;

    if (req.file) {
        newListing.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    }

    newListing.geometry = response.body.features[0].geometry;

    const savedListings = await newListing.save();
    console.log(savedListings);

    req.flash("success", "New listing created");
    res.redirect("/listings");
};

module.exports.RenderEditForm = async (req, res) => {
    let { id } = req.params;
    id = id.trim();

    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing does not exist");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");

    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
    if (!req.body.listing) {
        throw new ExpressError(400, "Send valid data for listing");
    }

    let { id } = req.params;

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

    if (req.body.listing.category) {
        req.body.listing.category = categoryMap[req.body.listing.category.toLowerCase()] || req.body.listing.category;
    }

    const listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    if (req.file) {
        listing.image = {
            url: req.file.path,
            filename: req.file.filename
        };
        await listing.save();
    }

    req.flash("success", "Listing updated");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    const deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);

    req.flash("success", "Listing deleted");
    res.redirect("/listings");
};
