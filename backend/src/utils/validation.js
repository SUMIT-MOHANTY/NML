const Joi = require('joi');

// Booking validation schema
const bookingValidation = (data) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    serviceId: Joi.string().required(),
    date: Joi.date().required(),
    startTime: Joi.string().required(),
    endTime: Joi.string().required(),
    notes: Joi.string().allow(''),
    status: Joi.string().valid('pending', 'confirmed', 'cancelled')
  });

  return schema.validate(data);
};

module.exports = {
  bookingValidation
};
