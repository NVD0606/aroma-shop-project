const express = require("express");
const router = express.Router();
const commentController = require("../controllers/commentController")
const userController = require("../controllers/userController")

// Middleware isLoggedIn: ngăn user chưa login gửi POST review
router.post("/", userController.isLoggedIn, async (req, res, next) => {
    try {
        let comment = {
            userId: req.session.user.id,
            productId: req.body.productId,
            message: req.body.message
        }
        if (!isNaN(req.body.parentCommentId) && req.body.parentCommentId != '') {
            comment.parentCommentId = req.body.parentCommentId;
        }
        console.log(comment)
        let data = await commentController.add(comment);
        console.log("User id: " + data.userId)
        console.log("Product id: " + data.productId)
        console.log("Meassage: " + data.message)
        // console.log(data.productId)
        res.redirect("/products/" + data.productId);
    } catch (err) {
        next(err);
    }
})



module.exports = router;