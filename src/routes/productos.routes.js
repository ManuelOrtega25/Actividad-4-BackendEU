const express = require('express');
const controller = require('../controllers/productos.controller');

const router = express.Router();

//rutas 
router.get('/', controller.getAll);
router.get('/activos', controller.getAllVisible);
router.get('/search', controller.search); //aqui esta la busqueda dinamica, ya estaba desde antes pero igual la señalo para que quede demasiado claro
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

module.exports = router;