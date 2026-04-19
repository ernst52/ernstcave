import Joi from 'joi'; // For validation so you can't insert a field that isn't complete

export const createNikkiSchema = Joi.object({
    slug: Joi.string().required(),
    title: Joi.string().required(),
    create_date: Joi.string().required(),
    preview: Joi.string().required(),
    tags: Joi.array().items(Joi.string()).required(),
    nikki_content: Joi.string().required()
})

export const updateNikkiSchema = Joi.object({
    title: Joi.string().required(),
    preview: Joi.string().required(),
    tags: Joi.array().items(Joi.string()).required(),
    nikki_content: Joi.string().required(),
});

export const loginAdmin = Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required(),
});