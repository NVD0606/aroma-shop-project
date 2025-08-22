const express = require("express");
const router = express.Router();
const models = require("../models")
const categoryController = require("../controllers/categoryController")
const productController = require("../controllers/productController")


router.get("/", async (req, res, next) => {
    let cart = req.session.cart;
    res.locals.cart = cart.getCart();
    // console.log(cart.items)
    // console.log(cart.items.length)
    res.render("cart");
})

router.post("/", async (req, res, next) => {
    try {
        let productId = req.body.id;
        // let quantity = isNaN(req.body.quantity) ? req.body.quantity : 1;
        let quantity = !isNaN(req.body.quantity) ? parseInt(req.body.quantity, 10) : 1;

        let product = await productController.getById(productId);
        let cartItem = req.session.cart.add(product, productId, quantity);
        // console.log(cartItem)
        res.json(cartItem);
    } catch (err) {
        throw new Error(err);
    }
})

router.put("/", (req, res) => {
    let productId = req.body.id;
    let quantity = req.body.quantity;
    let cartItem = req.session.cart.update(productId, quantity);
    res.json(cartItem);
})
router.delete("/", (req, res) => {
    let productId = req.body.id;

    req.session.cart.remove(productId);
    res.json({
        totalQuantity: req.session.cart.totalQuantity,
        totalPrice: req.session.cart.totalPrice,
    });
})
router.delete("/all", (req, res) => {

    req.session.cart.empty();
    res.sendStatus(204);
    res.end();
})

module.exports = router;