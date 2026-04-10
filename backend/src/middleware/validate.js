export function validate(schema) { // Schema param got passed down from route
    return(req, res, next) => {
        const { error, value } = schema.validate(req.body)
        if (error) {
            // error.messsage = 'Invalid request!' No need since Joi auto generate it
            next(error)
        }  else {
            req.body = value;
            next(); //  just passes to whatever comes next in the route chain
        }
    }
}
