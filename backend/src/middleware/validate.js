export function validate(schema) { // Schema param got passed down from route
    return(req, res, next) => {
        const { error, value } = schema.validate(req.body)
        if (error) {
            // error.messsage = 'Invalid request!' No need since Joi auto generate it
            next(error)
            // How tf does it reaches outside? Lemme explain below
            // next(err) finds errorHandler automatically — no import needed.
            // index.js registered it via app.use(errorHandler) at startup,
            // which added it to Express's middleware stack.
            // Any function with (req, res, next) signature is part of that stack,
            // so Express knows to route errors there.
        }  else {
            req.body = value;
            next(); //  just passes to whatever comes next in the route chain
        }
    }
}
