const { Router } = require('express');
const { authenticate, googleLoginLimit } = require('../auth');
const authController = require('../controllers/authController');
const healthController = require('../controllers/healthController');
const reportController = require('../controllers/reportController');
const resourceController = require('../controllers/resourceController');
const userController = require('../controllers/userController');

const router = Router();

router.post('/api/auth/google', googleLoginLimit, authController.googleLogin);
router.use('/api', authenticate);

router.get('/health', healthController.check);
router.get('/api/me', userController.me);
router.get('/api/reports/financial-movements', reportController.financialMovements);

for (const path of resourceController.paths) {
  const base = `/api/${path}`;
  const controller = resourceController.handlers[path];

  router.route(base).get(controller.list).post(controller.create);
  router
    .route(`${base}/:id`)
    .get(controller.getById)
    .patch(controller.update)
    .delete(controller.remove);
}

module.exports = router;
