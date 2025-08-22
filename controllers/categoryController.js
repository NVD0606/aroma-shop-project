const controller = {}
const models = require("../models")
const Category = models.Category;
const { Op } = require("sequelize");

controller.getAll = async (query) => {
    try {
        let options = {
            include: [
                {
                    model: models.Product,
                    where: {}
                }
            ],
            attributes: ["id", "name", "imagepath", "summary"],
            order: [["id", "ASC"]]
        }
        if (query.search != '') {
            options.include[0].where.name = { [Op.iLike]: `%${query.search}%` }
        }
        const categories = await Category.findAll(options);
        return categories;
    } catch (error) {
        console.error('Error fetching categories:', error);
        throw new Error('Could not retrieve categories');
    }
};



module.exports = controller