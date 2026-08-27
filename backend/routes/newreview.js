const express=require("express");
const router=express.Router({mergeParams:true});  //mergeParams is udsed tio incliude the parent router info
const wrapAsync=require("../utils/wrapAsync.js");
const ExpressError=require("../utils/ExpressError.js");
const {listingSchema,reviewSchema}=require("../schema.js");
const Review=require("../models/review.js");
const Listing=require("../models/listing.js");
const methodOverride=require("method-override");
/*validate review*/

const validateReview=(req,res,next)=>{

   let {error}= reviewSchema.validate(req.body);
 if(error){
  let errmsg=error.details.map((el)=> el.message).join(",");
  throw new ExpressError(400,errmsg);
 }
 else{
  next();
 }
}



  /*review*/
  //post route
  router.post("",validateReview,wrapAsync(async(req,res)=>{
      let listing= await Listing.findById(req.params.id);
      if (!listing) {
        if (req.headers.accept && req.headers.accept.includes("application/json")) {
          return res.status(404).json({ error: "Listing not found" });
        }
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
      }
      let newReview=new Review(req.body.review);
      listing.reviews.push(newReview);
      await newReview.save();
      await listing.save();
      req.flash("success", "New review added successfully!");
      if (req.headers.accept && req.headers.accept.includes("application/json")) {
        return res.status(201).json({ success: true, message: "New review added successfully!", review: newReview });
      }
      res.redirect(`/listings/${listing._id}`);
  }));

  // delete review route
  router.delete("/:reviewId",wrapAsync(async(req,res)=>{
    let{id,reviewId}=req.params;
    await Listing.findByIdAndUpdate(id,{ $pull: { reviews: reviewId } });  //$pull operator is used
    await Review.findByIdAndDelete(reviewId);  //delete review
    req.flash("success", "review deleted");
    if (req.headers.accept && req.headers.accept.includes("application/json")) {
      return res.json({ success: true, message: "review deleted" });
    }
    res.redirect(`/listings/${id}`);
  }));

  module.exports=router;