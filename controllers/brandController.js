const controller = {}
const { where } = require("sequelize");
const models = require("../models")
const Brand = models.Brand;
const { Op } = require("sequelize");

controller.getAll = async (query) => {
    try {
        let options = {
            include: [
                {
                    model: models.Product,
                    where: {
                        price: {
                            [Op.gte]: query.min,
                            [Op.lte]: query.max,
                        }
                    }
                }
            ],
            attributes: ["id", "name"],
        }
        if (query.category > 0) {
            options.include[0].where.categoryId = query.category
        }
        if (query.search != '') {
            options.include[0].where.name = { [Op.iLike]: `%${query.search}%` }
        }
        if (query.color > 0) {
            options.include[0].include = [{
                model: models.ProductColor,
                attributes: [],
                where: {
                    colorId: query.color
                }
            }]
        }
        return await Brand.findAll(options)
    } catch (err) {
        throw new Error(err)
    }
}


module.exports = controller;