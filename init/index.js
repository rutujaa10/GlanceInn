const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const mbxgeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
require('dotenv').config({ path: '../.env' });
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxgeocoding({ accessToken: mapToken });

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
    // Get all existing listings
    const existingListings = await Listing.find({});
    
    // Process each listing from data.js
    for (let listing of initData.data) {
        // Check if listing already exists
        const exists = existingListings.some(existing => 
            existing.title === listing.title && 
            existing.location === listing.location
        );
        
        if (!exists) {
            try {
                // Get geometry data for new listing
                let response = await geocodingClient.forwardGeocode({
                    query: `${listing.location}, ${listing.country}`,
                    limit: 1,
                }).send();
                
                if (response.body.features && response.body.features.length > 0) {
                    // Create new listing with all required fields
                    const newListing = new Listing({
                        ...listing,
                        geometry: response.body.features[0].geometry,
                        owner: "67e8d62ff4d247348da6725a" // Set default owner
                    });
                    
                    await newListing.save();
                    console.log(`Added new listing: ${listing.title} with geometry:`, response.body.features[0].geometry);
                } else {
                    console.error(`No geometry data found for ${listing.location}, ${listing.country}`);
                }
            } catch (error) {
                console.error(`Error processing listing ${listing.title}:`, error.message);
            }
        }
    }
    
    // Update existing listings that need geometry or owner
    for (let listing of existingListings) {
        let needsUpdate = false;
        
        // Check and update owner if missing
        if (!listing.owner) {
            listing.owner = "67e8d62ff4d247348da6725a";
            needsUpdate = true;
            console.log(`Updated owner for listing: ${listing.title}`);
        }
        
        // Check and update geometry if missing
        if (!listing.geometry || !listing.geometry.coordinates) {
            try {
                let response = await geocodingClient.forwardGeocode({
                    query: `${listing.location}, ${listing.country}`,
                    limit: 1,
                }).send();
                
                if (response.body.features && response.body.features.length > 0) {
                    listing.geometry = response.body.features[0].geometry;
                    needsUpdate = true;
                    console.log(`Updated geometry for ${listing.title}:`, response.body.features[0].geometry);
                }
            } catch (error) {
                console.error(`Error updating geometry for ${listing.title}:`, error.message);
            }
        }
        
        // Save if any updates were made
        if (needsUpdate) {
            try {
                await listing.save();
                console.log(`Saved updates for listing: ${listing.title}`);
            } catch (error) {
                console.error(`Error saving updates for ${listing.title}:`, error.message);
            }
        }
    }
    
    console.log("Data initialization completed");
};

initDB();