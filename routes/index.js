var express = require('express');
var router = express.Router();
var userModel = require('./users');  
var upload = require("./multer");
var passport = require("passport");
var postModel = require("./post");
var videoModel = require("./vedios");

const localStrategy = require("passport-local");
passport.use(new localStrategy(userModel.authenticate()));


/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('home',{nav: false});
});

router.get('/register', function(req, res, next) {
  res.render('index',{nav: false});
});
router.get('/profile', isLoggedIn, async function(req, res, next) {
  const user = await userModel
  .findOne({username: req.session.passport.user})
  .populate("posts")
  .populate("videos")
  res.render("profile", {user, nav: true});
});
router.get('/show/posts', isLoggedIn, async function(req, res, next) {
  const user = await userModel
  .findOne({username: req.session.passport.user})
  .populate("posts")
  
  res.render("show", {user, nav: true});
});
router.get('/show/videos', isLoggedIn, async function(req,res,next){
  const user = await userModel
  .findOne({username: req.session.passport.user})
  .populate("videos")

  res.render("showvideo", {user, nav: true});
});
router.get('/feed', isLoggedIn, async function(req, res, next) {
  try{
      const user = await userModel
      .findOne({username: req.session.passport.user})
  const posts = await postModel.find().populate("user");
  const videos = await videoModel.find().populate("user");

  let feed=[...posts,...videos];
  feed.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.render("feed", {user,feed, nav: true});}

  catch(error){
    console.log(error);
    res.status(500).send("server error");
  }
});
  


router.post('/fileupload', isLoggedIn, upload.single("image"), async function(req, res, next) {
  const user = await userModel.findOne({username: req.session.passport.user});
  
  user.profileImage = req.file.filename;
  await user.save();
  res.redirect("/profile")
});

// routes/post.js ya app.js


router.get('/add', isLoggedIn, async function(req, res, next) {
  const user = await userModel.findOne({username: req.session.passport.user});

  res.render("add", {user, nav: true});
});

router.post('/createpost', isLoggedIn, upload.single("postimage"), async function(req, res, next) {
  const user = await userModel.findOne({username: req.session.passport.user});
  const post = await postModel.create({
    user: user._id,
    title: req.body.title,
    description: req.body.description,
    image: req.file.filename
  }); 
  user.posts.push(post._id);
  await user.save();
  res.redirect("/profile");
});

router.get('/addvideo', isLoggedIn, async function(req, res, next) {
  const user = await userModel.findOne({username: req.session.passport.user});

  res.render("addvideo", {user, nav: true});
});
router.post('/createvideo', isLoggedIn, upload.single("postvideo"), async function(req, res, next){
  const user = await userModel.findOne({username: req.session.passport.user});
  const video = await videoModel.create({
    user: user._id,
    title: req.body.title,
    description: req.body.description,
    video: req.file.filename
  });
  user.videos.push(video._id);
  await user.save();
  res.redirect("/profile");
});
router.get("/saved/post/:id", isLoggedIn, async function (req, res, next) {
  try {
    const postId = req.params.id;

    // yaha req.user._id use karna hai, na ki user._id
    const user = await userModel.findById(req.user._id);

    if (!user) {
      return res.status(404).send("User not found");
    }

    if (!user.savedPosts.includes(postId)) {
      user.savedPosts.push(postId);
      await user.save();
    }

    res.redirect("/saved");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// GET search page

router.get("/saved", isLoggedIn, async function(req, res, next) {
  try {
    const user = await userModel
      .findOne({ username: req.session.passport.user })
      .populate("savedPosts"); // ✅ yaha populate karna hai

    if (!user) {
      return res.status(404).send("User not found");
    }

    res.render("saved", { user, savedPosts: user.savedPosts, nav: true });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

router.get("/delete/post/:id", isLoggedIn, async function(req,res,next){
  try{
    postId=req.params.id;
    const user=await userModel.findOne({username:req.session.passport.user});
    if(!user){
      return  res.status(404).send("user not found");
    }
    user.savedPosts.pull(postId);
    await user.save();
    res.redirect("/saved");
  }
  catch(err){
    console.log(err);
    res.status(500).send("server error");
  }
})
// Profile by ID
router.get("/profile/:id", isLoggedIn, async (req, res) => {
  try {
    const user = await userModel
      .findById(req.params.id)
      .populate("posts")
      .populate("videos");

    if (!user) {
      return res.status(404).send("User not found");
    }

    res.render("profile", { user,nav:true });
  } catch (err) {
    console.log(err);
    res.status(500).send("Server error");
  }
});


router.get("/search", isLoggedIn, async (req, res) => {
  try {
    const username = req.query.username;
    const user = await userModel.findOne({ username: username });

    if (!user) {
      return res.render("search", { error: "User not found" });
    }

    res.redirect(`/profile/${user._id}`); // us user ki profile page pe bhej do
  } catch (err) {
    console.log(err);
    res.status(500).send("Server error");
  }
});



router.get('/login', function(req, res, next) {

  res.render("login",{error:req.flash("error"), nav: false});
});
router.post('/register', function(req, res,) {
  var userdata=new userModel({
    username : req.body.username,
    name : req.body.name,
    email : req.body.email,
    contact : req.body.contact,

  });
userModel.register(userdata, req.body.password)
.then(function(registeredUser){
  passport.authenticate("local")(req,res,function(){
    res.redirect("/profile");
  })
})
});
router.post("/login", passport.authenticate("local",{
  successRedirect:"/profile",
  failureRedirect:"/login",
  failureFlash:true
}),function(req,res){ } )

router.get("/logout", function(req, res, next){
req.logout(function(err){
  if(err){
    return next(err);
  } res.redirect("/login");
});
});
function isLoggedIn(req,res,next){
  if(req.isAuthenticated()){
    return next();
  }res.redirect("/login");
}

module.exports = router;
