const { ObjectId } = require('mongodb');
const mongoose = require('mongoose');
// const favourite = require('./favourite');

const homeSchema = new mongoose.Schema({
  homeName: {
    type: String, required: true
  },
  Price: {
    type:String, required: true
  },
  Location: {
    type:String, required: true
  },
  Rating: {
    type: String, required:true
  },
  Photo: {type: String},
  description: {type: String}
});

// homeSchema.pre('findOneAndDelete', 
//   async function(){
//     const homeId = this.getQuery()._id;
//   await favourite.deleteMany({homeId: homeId});
// });

module.exports = mongoose.model('Home', homeSchema);