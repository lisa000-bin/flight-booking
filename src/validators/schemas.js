const { z } = require('zod');

exports.registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6)
  })
});

exports.loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string()
  })
});

exports.createFlightSchema = z.object({
  body: z.object({
    flightNumber: z.string().min(2),
    fromCity: z.string().min(2),
    toCity: z.string().min(2),
    departureAt: z.string().refine(v => !isNaN(Date.parse(v)), { message: 'Невалидная дата' }),
    price: z.number().positive(),
    capacity: z.number().int().positive()
  })
});

exports.createBookingSchema = z.object({
  body: z.object({
    flightId: z.string().uuid()
  })
});