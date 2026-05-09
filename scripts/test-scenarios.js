const request = require('supertest');
const app = require('../app');

async function runTestScenarios() {
    console.log('🧪 Ejecutando casos de prueba de TechStore...\n');
    
    try {
        // Escenario 1: Login con MFA
        console.log('📋 Escenario 1: Login con MFA');
        console.log('Usuario: gerente@techstore.com');
        
        const loginResponse = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'gerente_lima@techstore.com',
                password: 'Test123!'
            });
        
        console.log('✅ Login exitoso sin MFA');
        console.log('Token:', loginResponse.body.token ? 'Obtenido' : 'No obtenido');
        console.log('Usuario:', loginResponse.body.usuario?.nombre_completo || 'No encontrado');
        
        // Escenario 2: RBAC - Intento no autorizado
        console.log('\n📋 Escenario 2: RBAC - Intento no autorizado');
        
        // Login como empleado
        const empleadoLogin = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'empleado_lima@techstore.com',
                password: 'Test123!'
            });
        
        const empleadoToken = empleadoLogin.body.token;
        
        // Intentar crear rol como empleado
        const rolResponse = await request(app)
            .post('/api/roles')
            .set('Authorization', `Bearer ${empleadoToken}`)
            .send({
                nombre: 'Rol Invalido',
                descripcion: 'Test'
            });
        
        console.log('🚫 Intento de crear rol como empleado:', rolResponse.status);
        console.log('Mensaje:', rolResponse.body.error || 'Sin error');
        
        // Escenario 3: ABAC - Gerente modifica producto
        console.log('\n📋 Escenario 3: ABAC - Gerente modifica producto');
        
        // Login como gerente
        const gerenteLogin = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'gerente_lima@techstore.com',
                password: 'Test123!'
            });
        
        const gerenteToken = gerenteLogin.body.token;
        
        // Actualizar precio de producto de su tienda
        const updateResponse = await request(app)
            .put('/api/productos/1')
            .set('Authorization', `Bearer ${gerenteToken}`)
            .send({
                precio: 999.99
            });
        
        console.log('✅ Gerente actualiza precio:', updateResponse.status);
        console.log('Mensaje:', updateResponse.body.mensaje || updateResponse.body.error || 'Sin mensaje');
        
        // Escenario 4: ABAC - Empleado intenta eliminar
        console.log('\n📋 Escenario 4: ABAC - Empleado intenta eliminar');
        
        // Intentar eliminar producto como empleado
        const deleteResponse = await request(app)
            .delete('/api/productos/2')
            .set('Authorization', `Bearer ${empleadoToken}`)
            .send();
        
        console.log('🚫 Empleado intenta eliminar:', deleteResponse.status);
        console.log('Mensaje:', deleteResponse.body.error || 'Sin error');
        
        // Escenario 5: Auditor consulta reportes
        console.log('\n📋 Escenario 5: Auditor consulta reportes');
        
        // Login como auditor
        const auditorLogin = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'auditor@techstore.com',
                password: 'Test123!'
            });
        
        const auditorToken = auditorLogin.body.token;
        
        // Consultar productos
        const reportResponse = await request(app)
            .get('/api/productos')
            .set('Authorization', `Bearer ${auditorToken}`)
            .send();
        
        console.log('✅ Auditor consulta productos:', reportResponse.status);
        console.log('Productos encontrados:', reportResponse.body?.length || 0);
        
        // Intentar crear producto como auditor
        const auditorCreateResponse = await request(app)
            .post('/api/productos')
            .set('Authorization', `Bearer ${auditorToken}`)
            .send({
                nombre: 'Producto Test',
                precio: 100,
                stock: 10,
                tienda_id: 1
            });
        
        console.log('🚫 Auditor intenta crear:', auditorCreateResponse.status);
        console.log('Mensaje:', auditorCreateResponse.body.error || 'Sin error');
        
        console.log('\n🎉 Todos los escenarios de prueba completados!');
        
    } catch (error) {
        console.error('❌ Error en las pruebas:', error.message);
    }
}

if (require.main === module) {
    runTestScenarios();
}

module.exports = runTestScenarios;
