//repository que use todo la semana (con modificaciones againo)
const pool = require('../db');

class ProductosRepository {
    //getall
    async getAll() {
        const result = await pool.query('SELECT * FROM productos ORDER BY id DESC');
        return result.rows;
    }

    //getallactivos
    async getAllActive() {
        const result = await pool.query(
            'SELECT id, nombre, precio FROM productos WHERE activo = true' 
        );
        return result.rows;
    }
 
    //getbyid
    async getById(id) {
        const result = await pool.query(
            'SELECT id, nombre, precio, stock, descripcion FROM productos WHERE id = $1',
            [id]
        );
        return result.rows[0]; 
    }

    //create con un sku falso, los campos que faltan se ponen por defecto 
    async create(data) {
        const { nombre, precio, marca, categoria } = data;
        //aqui use el math.random para generar un numero aleatorio (lo saque de google cffffff)
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        const skuFalso = 'SK' + randomNum; 
        const result = await pool.query(
            `INSERT INTO productos 
            (nombre, precio, marca, categoria, sku, modelo, descripcion, stock) 
            VALUES ($1, $2, $3, $4, $5, 'Modelo X', 'Descripción pendiente', 10) 
            RETURNING *`,
            [
                nombre, 
                precio, 
                marca || 'Genérico', 
                categoria || 'Varios',
                skuFalso 
            ]
        );
        return result.rows[0];
    }
 
//update usando el coalesce explicado en clase para que no me de error si no envio datos
    async update(id, data) {
        const { nombre, precio } = data;

        const result = await pool.query(
            'UPDATE productos SET nombre = COALESCE($1, nombre), precio = COALESCE($2, precio) WHERE id = $3 RETURNING *',
            
            [nombre ?? null, precio ?? null, id]
        );

        return result.rows[0] || null;
    }
    
    //delete se usa para eliminar un producto
    async delete(id) {
        const result = await pool.query(
            'DELETE FROM productos WHERE id = $1 RETURNING id',
            [id]
        );
        return result.rowCount > 0 || null;
    }

    //buscar dinamico usando el where y el and para que no me de error si no envio datos, 
    //tambien se usa la paginacion
    async buscarDinamico({ nombre, minPrecio, maxPrecio, page = 1, limit = 5 }) {
        let query = 'SELECT * FROM productos';
        const params = [];
        const conditions = [];
        
        //validaciones
        //filtro nombre
        if (nombre) {
            conditions.push(`nombre ILIKE $${params.length + 1}`);
            params.push(`%${nombre}%`);
        }
     
        //filtro minprecio
        if (minPrecio) {
            conditions.push(`precio >= $${params.length + 1}`);
            params.push(minPrecio);
        }

        //filtro maxprecio
        if (maxPrecio) {
            conditions.push(`precio <= $${params.length + 1}`);
            params.push(maxPrecio);
        }

        //aqui se concatena el where
        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        //paginacion
        const offset = (page - 1) * limit;
        query += ` ORDER BY id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
        params.push(Number(limit), Number(offset));

        const result = await pool.query(query, params);
        
        //retorna
        return {
            data: result.rows,
            page: Number(page),
            limit: Number(limit),
            total: result.rowCount 
        };
    }
}

module.exports = { ProductosRepository };