const controller = {}
const models = require("../models")
const Review = models.Review;
const Product = models.Product;
const { Op, where } = require("sequelize");

controller.add = async (review) => {
    try {
        let data = await Review.findOne({
            where: {
                userId: review.userId,
                productId: review.productId
            }
        });
        if (data) {
            await Review.update(review, {
                where: {
                    userId: review.userId,
                    productId: review.productId
                }
            })
        } else {
            await Review.create(review);
        }
        let product = await Product.findOne({
            include: [{ model: Review }],
            where: { id: review.productId }
        })
        let overallReview = 0;
        for (let i = 0; i < product.Reviews.length; i++) {
            overallReview += product.Reviews[i].rating;
        }
        overallReview = overallReview / product.Reviews.length;
        overallReview = Number(overallReview.toFixed(2));

        return await Product.update(
            {
                overallReview: overallReview,
                reviewCount: product.Reviews.length
            },
            {
                where: { id: product.id }
            }
        )
    } catch (error) {
        throw new Error(error);
    }
};
controller.getUserReviewForProDuct = async (userId, productId) => {
    try {
        return await Review.findOne({
            where: { userId, productId }
        })
    } catch (error) {
        throw new Error(error);
    }
}


module.exports = controller