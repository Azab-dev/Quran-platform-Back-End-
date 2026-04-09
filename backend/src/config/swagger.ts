import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Application } from 'express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'منصة مسابقة تحفيظ القرآن - API Documentation',
      version: '1.0.0',
      description: 'توثيق كامل لجميع APIs الخاصة بمنصة مسابقة تحفيظ القرآن الكريم',
      contact: {
        name: 'API Support',
        email: 'support@quran-platform.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:4000',
        description: 'Development Server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'أدخل الـ JWT Token الذي حصلت عليه من تسجيل الدخول'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '67a1b2c3d4e5f6789' },
            name: { type: 'string', example: 'محمد أحمد' },
            email: { type: 'string', example: 'mohamed@test.com' },
            role: { type: 'string', enum: ['student', 'admin'], example: 'student' },
            points: { type: 'number', example: 100 },
            grade: { type: 'string', example: 'الصف الثالث الإعدادي' }
          }
        },
        Product: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string', example: 'قلم أزرق فاخر' },
            description: { type: 'string', example: 'قلم كتابة عالي الجودة' },
            price: { type: 'number', example: 50 },
            category: { type: 'string', example: 'أدوات مدرسية' },
            stock: { type: 'number', example: 100 },
            isAvailable: { type: 'boolean', example: true }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'رسالة الخطأ' }
          }
        }
      }
    },
    tags: [
      { name: 'Authentication', description: 'تسجيل الدخول والخروج' },
      { name: 'Users', description: 'إدارة المستخدمين' },
      { name: 'Products', description: 'إدارة المنتجات' },
      { name: 'Store', description: 'عمليات الشراء' },
      { name: 'Points', description: 'إدارة النقاط' },
      { name: 'Auctions', description: 'المزادات' },
      { name: 'Competitions', description: 'المسابقات' }
    ]
  },
  apis: ['./src/routes/*.ts']
};

const specs = swaggerJsdoc(options);

export const setupSwagger = (app: Application): void => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'API Documentation - Quran Platform'
  }));
  
  console.log('📚 Swagger Docs: http://localhost:5000/api-docs');
};