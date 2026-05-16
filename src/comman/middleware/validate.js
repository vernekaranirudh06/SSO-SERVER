export function dtoValidate(schema) {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body, { abortEarly: false });

        if (error) {
        return res.status(400).json({
            error: 'validation_error',
            details: error.details.map(d => d.message)
        });
        }

        req.body = value; // use the sanitized value from Joi
        next();
    };
    }