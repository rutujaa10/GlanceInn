const Joi = require('joi');
const review = require('./models/review');

module.exports.listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        location: Joi.string().required(),
        country: Joi.string().required(),
        price: Joi.number().required().min(0),
        category: Joi.string().valid(
            'rooms',
            'iconic-cities',
            'mountains',
            'castle',
            'boats',
            'ski-in-out',
            'apartment',
            'luxury',
            'woodlands',
            'lake',
            'amazing-pools',
            'cabins',
            'camping',
            'farm',
            'arctic',
            'beach',
            'countryside',
            'bed-and-breakfasts',
            'campsite',
            'historical-homes'
        
                // 'Rooms', 'Iconic Cities', 'Mountains', 'Castles', 'Boat',
                // 'Ski-in/out', 'Apartment', 'New', 'Woodlands', 'Lake',
                // 'Amazing Pools', 'Cabins', 'Camping', 'Farm', 'Arctic',
                // 'Beach', 'Countryside', 'Bed & Breakfasts', 'Campsite',
                // 'Historical Homes' 
        ).required(),
        image: Joi.object({
            url: Joi.string().allow("", null),
            filename: Joi.string().allow("", null)
        }).allow(null, ""),
        amenities: Joi.array().items(Joi.string().allow('').max(100)).optional(),

    }).required()
});

module.exports.reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().required().min(1).max(5),
        comment: Joi.string().required(),
    }).required(),
})