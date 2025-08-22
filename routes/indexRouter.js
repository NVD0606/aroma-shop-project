const express = require("express");
const router = express.Router();
const models = require("../models")
const categoryController = require("../controllers/categoryController")
const productController = require("../controllers/productController")


router.get("/", async (req, res, next) => {
    try {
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
        // console.log(queryParams)
        const categories = await categoryController.getAll(queryParams);
        const trendingProducts = await productController.getTrendingProducts();
        res.locals.categories = categories;
        // console.log(categories)
        res.locals.trendingProducts = trendingProducts;
        res.render('index');
    } catch (err) {
        next(err);
    }
})



module.exports = router;