const request = require('supertest');
const app = require('../app');

describe('TechStore API Tests', () => {
    let adminToken;
    let gerenteToken;
    let empleadoToken;
    
    beforeAll(async () => {
        // Crear usuarios de prueba y obtener tokens
        const adminLogin = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'admin@techstore.com',
                password: 'Admin123!'
            });
        
        adminToken = adminLogin.body.token;
    });

    describe('Auth Endpoints', () => {
        test('POST /api/auth/register - Debe registrar un nuevo usuario', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    email: 'test@techstore.com',
                    password: 'Test123!',
                    nombre_completo: 'Usuario Test',
                    tienda_id: 1
                });

            expect(response.status).toBe(201);
            expect(response.body.mensaje).toBe('Usuario registrado exitosamente');
        });

        test('POST /api/auth/login - Debe hacer login con credenciales válidas', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'admin@techstore.com',
                    password: 'Admin123!'
                });

            expect(response.status).toBe(200);
            expect(response.body.token).toBeDefined();
        });

        test('POST /api/auth/login - Debe rechazar credenciales inválidas', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'admin@techstore.com',
                    password: 'wrongpassword'
                });

            expect(response.status).toBe(401);
        });
    });

    describe('Role Endpoints', () => {
        test('GET /api/roles - Debe listar todos los roles', async () => {
            const response = await request(app)
                .get('/api/roles')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        });

        test('POST /api/roles - Debe crear un nuevo rol (Admin)', async () => {
            const response = await request(app)
                .post('/api/roles')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    nombre: 'Test Role',
                    descripcion: 'Role de prueba'
                });

            expect(response.status).toBe(201);
        });
    });

    describe('Product Endpoints', () => {
        test('POST /api/productos - Debe crear un producto', async () => {
            const response = await request(app)
                .post('/api/productos')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    nombre: 'Laptop Test',
                    descripcion: 'Laptop de prueba',
                    precio: 999.99,
                    stock: 10,
                    tienda_id: 1,
                    categoria: 'Electrónica',
                    es_premium: false
                });

            expect(response.status).toBe(201);
        });

        test('GET /api/productos - Debe listar productos', async () => {
            const response = await request(app)
                .get('/api/productos')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        });
    });
});

module.exports = app;
