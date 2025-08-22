const controller = {}
const models = require("../models")
const Comment = models.Comment;
const { Op } = require("sequelize");

controller.add = async (comment) => {
    try {
        let data = await Comment.create(comment)
        return data;
    } catch (error) {
        throw new Error(error);
    }
};



module.exports = controller