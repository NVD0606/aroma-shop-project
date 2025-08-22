const controller = {}
const models = require("../models")
const Color = models.Color;

const { Op } = require("sequelize");

controller.getAll = async (query) => {
    try {
        let options = {
            include: [{
                model: models.ProductColor,
                include: [{
                    model: models.Product,
                    attributes: [],
                    where: {
                        price: {
                            [Op.gte]: query.min,
                            [Op.lte]: query.max,
                        }
                    }
                }]
            }],
            attributes: ["id", "name"]
        }
        if (query.category > 0) {
            options.include[0].include[0].where.categoryId = query.category;
        }
        if (query.search != '') {
            options.include[0].include[0].where.name = { [Op.iLike]: `%${query.search}%` }
        }
        if (query.brand > 0) {
            options.include[0].include[0].where.brandId = query.brand;
        }

        return await Color.findAll(options)
    } catch (err) {
        throw new Error(err)
    }
}


module.exports = controller;