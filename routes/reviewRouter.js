const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController")
const userController = require("../controllers/userController")

// Middleware isLoggedIn: ngăn user chưa login gửi POST review
router.post("/", userController.isLoggedIn, async (req, res, next) => {
    try {
        let review = {
            userId: req.session.user.id,
            productId: req.body.productId,
            rating: req.body.rating,
            message: req.body.message
        }

        console.log(review)
        await reviewController.add(review);

        res.redirect("/products/" + review.productId);
    } catch (err) {
        next(err);
    }
})



module.exports = router;