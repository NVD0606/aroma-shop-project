const controller = {}
const models = require("../models")
const Product = models.Product
const ProductSpecification = models.ProductSpecification

const { Op } = require("sequelize");

controller.getTrendingProducts = async () => {
    try {
        return await Product.findAll({
            order: [["overallReview", "DESC"]],
            limit: 8,
            include: [{ model: models.Category }],
            attributes: ["id", "name", "imagepath", "price"]
        })
    } catch (err) {
        throw new Error(err);
    }
}
controller.getAll = async (query) => {
    try {

        let options = {
            include: [{ model: models.Category }],
            attributes: ["id", "name", "imagepath", "price"],
            where: {
                price: {
                    [Op.gte]: query.min,
                    [Op.lte]: query.max,
                }
            }
        };
        if (query.category > 0) {
            options.where.categoryId = query.category;
        }
        if (query.search != '') {
            options.where.name = { [Op.iLike]: `%${query.search}%` }
        }
        if (query.brand > 0) {
            options.where.brandId = query.brand;
        }
        if (query.color > 0) {
            options.include.push({
                model: models.ProductColor,
                attributes: [],
                where: { colorId: query.color }
            })
        }
        if (query.limit > 0) {
            options.limit = query.limit;
            options.offset = query.limit * (query.page - 1);
        }
        if (query.sort) {
            switch (query.sort) {
                case "name":
                    options.order = [["name", "ASC"]]
                    break;
                case "price":
                    options.order = [["price", "ASC"]]
                    break;
                case "overallReview":
                    options.order = [["overallReview", "ASC"]]
                    break;
                default:
                    options.order = [["name", "ASC"]]

            }
        }

        return await Product.findAndCountAll(options)
    } catch (err) {
        throw new Error(err);
    }
}
controller.getTopProducts = async () => {
    try {
        return await Product.findAll({
            order: [["overallReview", "DESC"]],
            limit: 12,
            include: [{ model: models.Category }],
            attributes: ["id", "name", "imagepath", "price"]
        })
    } catch (err) {
        throw new Error(err);
    }
}
// controller.getById = async (id) => {
//     try {
//         let product = await Product.findOne({
//             where: { id: id },
//             include: [{ model: models.Category }]
//         })
//         let specs = await ProductSpecification.findAll({
//             where: { productId: id },
//             include: [{ model: models.Specification }]
//         })
//         product.specs = specs;
//         return product;
//     } catch (err) {
//         throw new Error(err);
//     }
// }
controller.getById = async (id) => {
    try {
        let product = await Product.findOne({
            where: { id: id },
            include: [
                { model: models.Category }, // Lấy thông tin Category
                {
                    model: models.ProductSpecification, // Lấy thông số sản phẩm
                    include: [
                        { model: models.Specification } // Lấy chi tiết specification
                    ]
                },
                {
                    model: models.Comment,
                    where: { parentCommentId: null }, // chỉ lấy comment gốc
                    required: false, // để tránh bị lọc mất sản phẩm nếu không có comment nào
                    include: [
                        { model: models.User }, // lấy user của comment
                        {
                            model: models.Comment, // lấy subcomments nếu muốn
                            as: 'SubComments',
                            include: [{ model: models.User }]
                        }
                    ]
                },
                {
                    model: models.Review,
                    required: false,
                    include: [{ model: models.User }]
                }
            ]
        });
        // Counting stars
        let stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(product.Reviews.filter(item => (item.rating == i)).length)
        }
        product.stars = stars;
        // console.log(product.Reviews)
        // console.log(product.stars)
        return product;
    } catch (err) {
        throw new Error(err);
    }
};


module.exports = controller;