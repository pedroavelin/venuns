const {
  Category,
  DailyOperation,
  Driver,
  FinancialMovement,
  Motorcycle,
  MovementType,
  PaymentMethod,
} = require('../models');
const { HttpError } = require('../errors');
const { parseId, validatePayload } = require('../validation');

const id64 = { type: 'bigint' };
const id32 = { type: 'integer' };
const optionalText = (max) => ({ type: 'string', max, nullable: true });
const optionalLongText = { type: 'text', nullable: true };
const optionalDate = { type: 'date', nullable: true };
const status = (values = ['ACTIVE', 'INACTIVE']) => ({
  type: 'enum',
  values,
});

const resources = [
  {
    path: 'drivers',
    model: Driver,
    fields: {
      name: { type: 'string', max: 150 },
      phone: optionalText(30),
      identity_number: { type: 'string', max: 30 },
      license_number: { type: 'string', max: 50 },
      address: optionalText(255),
      hire_date: optionalDate,
      status: status(),
      notes: optionalLongText,
    },
    required: ['name', 'identity_number', 'license_number'],
  },
  {
    path: 'motorcycles',
    model: Motorcycle,
    fields: {
      registration_number: { type: 'string', max: 30 },
      brand: { type: 'string', max: 80 },
      model: { type: 'string', max: 80 },
      year: { type: 'year' },
      color: { type: 'string', max: 40 },
      chassis_number: { type: 'string', max: 100 },
      engine_number: { type: 'string', max: 100 },
      acquisition_date: optionalDate,
      acquisition_value: { type: 'decimal', nullable: true },
      daily_amount: { type: 'decimal', nullable: true },
      status: status(['ACTIVE', 'INACTIVE', 'MAINTENANCE', 'SOLD']),
      notes: optionalLongText,
    },
    required: [
      'registration_number',
      'brand',
      'model',
      'year',
      'color',
      'chassis_number',
      'engine_number',
    ],
  },
  {
    path: 'daily-operations',
    model: DailyOperation,
    ownerScoped: true,
    fields: {
      motorcycle_id: id64,
      driver_id: id64,
      operation_date: { type: 'date' },
      daily_amount: { type: 'decimal' },
      notes: optionalLongText,
    },
    required: ['motorcycle_id', 'driver_id', 'operation_date', 'daily_amount'],
  },
  {
    path: 'movement-types',
    model: MovementType,
    fields: { name: { type: 'string', max: 30 } },
    required: ['name'],
  },
  {
    path: 'categories',
    model: Category,
    fields: {
      movement_type_id: id32,
      name: { type: 'string', max: 100 },
      description: optionalText(255),
      status: status(),
    },
    required: ['movement_type_id', 'name'],
  },
  {
    path: 'payment-methods',
    model: PaymentMethod,
    fields: {
      name: { type: 'string', max: 50 },
      status: status(),
    },
    required: ['name'],
  },
  {
    path: 'financial-movements',
    model: FinancialMovement,
    ownerScoped: true,
    fields: {
      motorcycle_id: id64,
      driver_id: { ...id64, nullable: true },
      operation_id: { ...id64, nullable: true },
      category_id: id32,
      movement_type_id: id32,
      payment_method_id: id32,
      amount: { type: 'decimal' },
      movement_date: { type: 'datetime' },
      description: optionalLongText,
      reference: optionalText(100),
    },
    required: [
      'motorcycle_id',
      'category_id',
      'movement_type_id',
      'payment_method_id',
      'amount',
      'movement_date',
    ],
  },
];

function ownerWhere(resource, userId) {
  return resource.ownerScoped ? { user_id: userId } : {};
}

function paginationValue(value, defaultValue, maxValue) {
  if (value === undefined) return defaultValue;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    throw new HttpError(400, 'Os parâmetros de paginação devem ser números inteiros.');
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maxValue) {
    throw new HttpError(400, 'Parâmetro de paginação fora do limite permitido.');
  }
  return parsed;
}

function createResourceController(resource) {
  return {
    async list(req, res) {
      for (const key of Object.keys(req.query)) {
        if (key !== 'page' && key !== 'limit') {
          throw new HttpError(400, 'A requisição contém um parâmetro não permitido.');
        }
      }
      const page = paginationValue(req.query.page, 1, 1000000000);
      const limit = paginationValue(req.query.limit, 20, 100);
      const { count, rows } = await resource.model.findAndCountAll({
        where: ownerWhere(resource, req.userId),
        limit,
        offset: (page - 1) * limit,
        order: [['id', 'ASC']],
      });
      res.json({
        data: rows,
        pagination: { page, limit, total: count, pages: Math.ceil(count / limit) },
      });
    },

    async create(req, res) {
      const values = validatePayload(req.body, resource.fields, resource.required);
      if (resource.ownerScoped) values.user_id = req.userId;
      const record = await resource.model.create(values);
      res.status(201).json({ data: record });
    },

    async getById(req, res) {
      const id = parseId(req.params.id);
      const record = await resource.model.findOne({
        where: { id, ...ownerWhere(resource, req.userId) },
      });
      if (!record) throw new HttpError(404, 'Registo não encontrado.');
      res.json({ data: record });
    },

    async update(req, res) {
      const id = parseId(req.params.id);
      const values = validatePayload(req.body, resource.fields);
      if (Object.keys(values).length === 0) {
        throw new HttpError(400, 'Indique pelo menos um campo para atualizar.');
      }
      const [updated] = await resource.model.update(values, {
        where: { id, ...ownerWhere(resource, req.userId) },
      });
      if (!updated) throw new HttpError(404, 'Registo não encontrado.');
      const record = await resource.model.findByPk(id);
      res.json({ data: record });
    },

    async remove(req, res) {
      const id = parseId(req.params.id);
      const deleted = await resource.model.destroy({
        where: { id, ...ownerWhere(resource, req.userId) },
      });
      if (!deleted) throw new HttpError(404, 'Registo não encontrado.');
      res.status(204).end();
    },
  };
}

const handlers = Object.fromEntries(
  resources.map((resource) => [resource.path, createResourceController(resource)]),
);

module.exports = { handlers, paths: resources.map((resource) => resource.path) };
