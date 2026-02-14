//controller que use todo la semana (con modificaciones obvio)

const { ProductosRepository } = require('../repositories/productos.repository');
const repo = new ProductosRepository();
const { validarProducto } = require('../domain/productos.rules');


//getall
async function getAll(req, res) {
    try {
        console.log("Entrando al controller getAll"); 
        
        //llamar al repo
        const productos = await repo.getAll();
        
        console.log("Datos recibidos de la repo:", productos); 
        
        return res.json(productos);
    } catch (error) {
        console.error("Error en getAll:", error); 
        
        return res.status(500).json({ error: error.message });
    }
}

//getallvisible
async function getAllVisible(req, res) {
    try {
        const productos = await repo.getAllActive();
        return res.json(productos);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}

//newsearch 
async function search(req, res) {
    try {
        const { nombre, minPrecio, maxPrecio, page, limit } = req.query;

        //validaciones
        if (minPrecio && isNaN(minPrecio)) {
             return res.status(400).json({ error: 'minPrecio debe ser número' });
        }
        if (maxPrecio && isNaN(maxPrecio)) {
             return res.status(400).json({ error: 'maxPrecio debe ser número' });
        }

        //aqui llamo a la funcion del repo que creé
        const resultados = await repo.buscarDinamico({ 
            nombre, 
            minPrecio, 
            maxPrecio, 
            page, 
            limit 
        });

        //si no hay datos devuelve array vacío pero con status 200
        return res.json(resultados);

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: error.message });
    }
}
//getbyid
async function getById(req, res) {
    try {
        const id = Number(req.params.id);
        const producto = await repo.getById(id);

        if (!producto) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }
        
        return res.json(producto);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}
//newcreate usando funciones async y try catch
async function create(req, res) {
    const { nombre, precio, marca, categoria } = req.body;

    const data = validarProducto({ nombre, precio, marca, categoria });

    if (data.error) {
        return res.status(400).json({ error: data.error });
    }

    try {
        const nuevo = await repo.create(data);

        return res.status(201).json(nuevo);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: error.message });
    }
}

//newupdate, sacaso de la clase JUEVES 12 DE FEBRERO
async function update(req, res) {
    try {
        const id = Number(req.params.id);
        const { nombre, precio } = req.body;
        
        if (precio !== undefined && 
           (!Number.isFinite(Number(precio)) || Number(precio) <= 0)) {
            return res.status(400).json({ error: 'Precio inválido' });
        }

        const actualizado = await repo.update(id, req.body);

        if (!actualizado) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        return res.json(actualizado);

    } catch (error) {
        console.error("error en update:", error);
        return res.status(500).json({ error: error.message });
    }
}

//remove
async function remove(req, res) {
    try {
        const id = Number(req.params.id);
        
        const ok = await repo.delete(id);

        if (!ok) {
            return res.status(404).json({ error: 'No encontrado' });
        }

        return res.status(204).send(); 
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}

module.exports = { getAll, getAllVisible, getById, search,create, update, remove };