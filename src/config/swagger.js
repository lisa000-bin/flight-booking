const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Flight Booking API',
      version: '1.0.0',
      description: 'API для бронирования авиабилетов'
    },
    servers: [{ url: '/api' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string', format: 'email' },
            role: { type: 'string', enum: ['USER', 'ADMIN'] }
          }
        },
        Flight: {
          type: 'object',
          required: ['flightNumber', 'fromCity', 'toCity', 'departureAt', 'price', 'capacity'],
          properties: {
            id: { type: 'string' },
            flightNumber: { type: 'string' },
            fromCity: { type: 'string' },
            toCity: { type: 'string' },
            departureAt: { type: 'string', format: 'date-time' },
            price: { type: 'number' },
            capacity: { type: 'integer' },
            bookedCount: { type: 'integer' }
          }
        },
        Booking: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            userId: { type: 'string' },
            flightId: { type: 'string' },
            status: { type: 'string', enum: ['ACTIVE', 'CANCELLED'] }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.js']
};

module.exports = swaggerJsdoc(options);