const express = require("express")
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const brandController = require("../controllers/brandController");
const colorController = require("../controllers/colorController");
const productController = require("../controllers/productController");
const reviewController = require("../controllers/reviewController");

router.get("/", async (req, res, next) => {
    try {
        res.locals.banner = "Shop Category"

        // console.log("Type:", req.query.constructor?.name);
        // console.log("Keys:", Object.keys(req.query));
        // console.log("Descriptor:", Object.getOwnPropertyDescriptor(req.query, "brand"));
        // if ((req.query.category == null) || isNaN(req.query.category)) {
        //     req.query.category = 0;
        // }
        // if ((req.query.brand == null) || isNaN(Number(req.query.brand))) {

        //     req.query.brand = 0;

        // }
        // if ((req.query.color == null) || isNaN(req.query.color)) {
        //     req.query.color = 0;
        // }


        const queryParams = {
            category: Number(req.query.category) || 0,
            brand: Number(req.query.brand) || 0,
            color: Number(req.query.color) || 0,
            min: Number(req.query.min) || 0,
            max: Number(req.query.max) || 100,
            sort: req.query.sort || 'name',
            limit: Number(req.query.limit) || 9,
            page: Number(req.query.page) || 1,
            search: req.query.search?.trim() || '',
        };
        console.log(queryParams)
        const categories = await categoryController.getAll(queryParams);
        const brands = await brandController.getAll(queryParams);
        const colors = await colorController.getAll(queryParams);
        const products = await productController.getAll(queryParams);
        res.locals.categories = categories;
        res.locals.brands = brands;
        res.locals.colors = colors;
        res.locals.products = products.rows;
        // console.log(products)
        // console.log(products.rows)
        // console.log(products.count)
        res.locals.pagination = {
            page: parseInt(queryParams.page),
            limit: parseInt(queryParams.limit),
            totalRows: products.count
        }
        // console.log(queryParams.page)
        // console.log(queryParams.limit)
        // console.log(products.count)
        res.render("category")
    } catch (err) {
        next(err);
    }
})

router.get("/:id", async (req, res, next) => {
    try {
        res.locals.banner = "Shop Single"

        let userId = req.session.user?.id || 0;

        let productId = req.params.id
        const product = await productController.getById(productId);
        const review = await reviewController.getUserReviewForProDuct(userId, productId) || { rating: 0, message: "" };
        res.locals.product = product;
        res.locals.userReview = review;
        // console.log(review)
        res.render("single-product");
    } catch (err) {
        next(err);
    }
})



module.exports = router;