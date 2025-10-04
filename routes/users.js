// models/User.js
const mongoose = require("mongoose");
const plm = require("passport-local-mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/photostdatabase");   


const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true, trim: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, unique: true, required: true, lowercase: true },
  password: {type:String},
  profileImage: { type: String  },
  contact: { type: Number},
  boards: {
    type:Array,
    default:[]
  },
  savedPosts: [
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: "post"
  }
],

  posts:[
    {
    type: mongoose.Schema.Types.ObjectId,
    ref:"post"
  }
],
videos :[
  {
    type: mongoose.Schema.Types.ObjectId,
    ref:"video"
  }
]
  
});


userSchema.plugin(plm);


module.exports = mongoose.model("User", userSchema);

