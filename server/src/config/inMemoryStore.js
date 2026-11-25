import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const dataDir = path.resolve('data');
const dbFilePath = path.join(dataDir, 'local_db.json');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

class Store {
  constructor() {
    this.data = {
      users: [],
      products: [],
      orders: [],
      faqs: [],
      tickets: [],
      conversations: [],
      agentlogs: [],
      supportsettings: [],
      notifications: [],
      auditlogs: [],
      departments: [],
      complaints: []
    };
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(dbFilePath)) {
        const raw = fs.readFileSync(dbFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        this.data = { ...this.data, ...parsed };
        console.log(`[LocalStore] Loaded persistent database from: ${dbFilePath}`);
      }
    } catch (err) {
      console.warn(`[LocalStore] Could not read db file, initializing fresh memory store: ${err.message}`);
    }
  }

  save() {
    try {
      fs.writeFileSync(dbFilePath, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error(`[LocalStore] Save error: ${err.message}`);
    }
  }

  getCollection(name) {
    const key = name.toLowerCase() + (name.endsWith('s') ? '' : 's');
    if (!this.data[key]) {
      this.data[key] = [];
    }
    return this.data[key];
  }
}

export const localStore = new Store();

// Helper to generate Mongo-like ObjectId
export const generateId = () => {
  const timestamp = Math.floor(Date.now() / 1000).toString(16);
  const random = 'xxxxxxxxxxxxxxxx'.replace(/[x]/g, () => (Math.random() * 16 | 0).toString(16));
  return timestamp + random;
};

// Query wrapper simulating Mongoose Query chain
class Query {
  constructor(collection, filter = {}, isSingle = false) {
    this.collection = collection;
    this.filter = filter;
    this.isSingle = isSingle;
    this.populateFields = [];
    this.sortField = null;
    this.sortAsc = true;
    this.limitCount = null;
  }

  sort(sortObj) {
    if (typeof sortObj === 'object') {
      const key = Object.keys(sortObj)[0];
      this.sortField = key;
      this.sortAsc = sortObj[key] >= 0;
    } else if (typeof sortObj === 'string') {
      this.sortField = sortObj.startsWith('-') ? sortObj.substring(1) : sortObj;
      this.sortAsc = !sortObj.startsWith('-');
    }
    return this;
  }

  limit(count) {
    this.limitCount = count;
    return this;
  }

  select() {
    return this;
  }

  lean() {
    return this;
  }

  populate(field, select) {
    this.populateFields.push({ field, select });
    return this;
  }

  async exec() {
    let items = this.collection.filter(item => matchFilter(item, this.filter));

    if (this.sortField) {
      items.sort((a, b) => {
        const valA = getNestedValue(a, this.sortField) || 0;
        const valB = getNestedValue(b, this.sortField) || 0;
        if (valA < valB) return this.sortAsc ? -1 : 1;
        if (valA > valB) return this.sortAsc ? 1 : -1;
        return 0;
      });
    }

    if (this.limitCount !== null) {
      items = items.slice(0, this.limitCount);
    }

    // Populate references
    for (const pop of this.populateFields) {
      for (const item of items) {
        await populateItem(item, pop.field);
      }
    }

    if (this.isSingle) {
      const match = items[0] || null;
      return match ? wrapDocument(match, this.collection) : null;
    }

    return items.map(i => wrapDocument(i, this.collection));
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }

  catch(reject) {
    return this.exec().catch(reject);
  }
}

// Deep filter matching
function matchFilter(item, filter) {
  if (!filter || Object.keys(filter).length === 0) return true;

  for (const key of Object.keys(filter)) {
    const filterVal = filter[key];

    if (key === '$or' && Array.isArray(filterVal)) {
      const anyMatch = filterVal.some(subFilter => matchFilter(item, subFilter));
      if (!anyMatch) return false;
      continue;
    }

    if (key === '$and' && Array.isArray(filterVal)) {
      const allMatch = filterVal.every(subFilter => matchFilter(item, subFilter));
      if (!allMatch) return false;
      continue;
    }

    const itemVal = getNestedValue(item, key);

    if (filterVal instanceof RegExp) {
      if (!filterVal.test(String(itemVal || ''))) return false;
    } else if (filterVal !== null && typeof filterVal === 'object' && !Array.isArray(filterVal)) {
      if (filterVal.$ne !== undefined && itemVal === filterVal.$ne) return false;
      if (filterVal.$nin !== undefined && filterVal.$nin.includes(itemVal)) return false;
      if (filterVal.$in !== undefined && !filterVal.$in.includes(itemVal)) return false;
      if (filterVal.$gte !== undefined && Number(itemVal) < Number(filterVal.$gte)) return false;
      if (filterVal.$gt !== undefined && Number(itemVal) <= Number(filterVal.$gt)) return false;
      if (filterVal.$lte !== undefined && Number(itemVal) > Number(filterVal.$lte)) return false;
      if (filterVal.$lt !== undefined && Number(itemVal) >= Number(filterVal.$lt)) return false;
      if (filterVal.$regex !== undefined) {
        const flags = filterVal.$options || 'i';
        const re = new RegExp(filterVal.$regex, flags);
        if (!re.test(String(itemVal || ''))) return false;
      }
    } else if (filterVal !== undefined) {
      if (String(itemVal || '') !== String(filterVal || '')) return false;
    }
  }

  return true;
}

function getNestedValue(obj, path) {
  if (!obj) return undefined;
  if (!path.includes('.')) return obj[path];
  const parts = path.split('.');
  let curr = obj;
  for (const p of parts) {
    if (curr === undefined || curr === null) return undefined;
    curr = curr[p];
  }
  return curr;
}

async function populateItem(item, field) {
  if (!item) return;
  const refId = item[field];
  if (!refId) return;

  if (typeof refId === 'object' && refId._id) return;

  const idStr = String(refId);

  // Users
  const user = localStore.getCollection('users').find(u => String(u._id) === idStr);
  if (user) {
    item[field] = { ...user };
    delete item[field].password;
    return;
  }

  // Products
  const prod = localStore.getCollection('products').find(p => String(p._id) === idStr);
  if (prod) {
    item[field] = { ...prod };
    return;
  }

  // Orders
  const ord = localStore.getCollection('orders').find(o => String(o._id) === idStr);
  if (ord) {
    item[field] = { ...ord };
    return;
  }

  // Tickets
  const tkt = localStore.getCollection('tickets').find(t => String(t._id) === idStr);
  if (tkt) {
    item[field] = { ...tkt };
    return;
  }
}

// Wrap plain object with Mongoose document methods
function wrapDocument(doc, collection) {
  if (!doc) return null;

  const wrapped = { ...doc };

  wrapped.save = async function () {
    const idx = collection.findIndex(i => String(i._id) === String(wrapped._id));
    if (idx >= 0) {
      collection[idx] = { ...wrapped };
    } else {
      collection.push({ ...wrapped });
    }
    localStore.save();
    return wrapped;
  };

  wrapped.toJSON = function () {
    const copy = { ...wrapped };
    delete copy.password;
    delete copy.save;
    delete copy.toJSON;
    delete copy.toObject;
    delete copy.comparePassword;
    return copy;
  };

  wrapped.toObject = wrapped.toJSON;

  wrapped.comparePassword = async function (entered) {
    return await bcrypt.compare(entered, wrapped.password);
  };

  return wrapped;
}

// Memory Model Factory mimicking Mongoose Model
export function createMemoryModel(modelName) {
  const collectionName = modelName.toLowerCase() + (modelName.endsWith('s') ? '' : 's');

  class MemoryModel {
    constructor(data) {
      this._id = data._id || generateId();
      this.createdAt = data.createdAt || new Date();
      this.updatedAt = data.updatedAt || new Date();
      Object.assign(this, data);
      return wrapDocument(this, localStore.getCollection(collectionName));
    }

    static find(filter = {}) {
      return new Query(localStore.getCollection(collectionName), filter, false);
    }

    static findOne(filter = {}) {
      return new Query(localStore.getCollection(collectionName), filter, true);
    }

    static findById(id) {
      return new Query(localStore.getCollection(collectionName), { _id: String(id) }, true);
    }

    static async findByIdAndUpdate(id, update, options = {}) {
      const col = localStore.getCollection(collectionName);
      const idx = col.findIndex(i => String(i._id) === String(id));
      if (idx === -1) return null;
      Object.assign(col[idx], update, { updatedAt: new Date() });
      localStore.save();
      return wrapDocument(col[idx], col);
    }

    static async findOneAndUpdate(filter, update, options = {}) {
      const col = localStore.getCollection(collectionName);
      const idx = col.findIndex(i => matchFilter(i, filter));
      if (idx === -1) return null;
      Object.assign(col[idx], update, { updatedAt: new Date() });
      localStore.save();
      return wrapDocument(col[idx], col);
    }

    static async findByIdAndDelete(id) {
      const col = localStore.getCollection(collectionName);
      const idx = col.findIndex(i => String(i._id) === String(id));
      if (idx === -1) return null;
      const removed = col.splice(idx, 1)[0];
      localStore.save();
      return wrapDocument(removed, col);
    }

    static async findOneAndDelete(filter) {
      const col = localStore.getCollection(collectionName);
      const idx = col.findIndex(i => matchFilter(i, filter));
      if (idx === -1) return null;
      const removed = col.splice(idx, 1)[0];
      localStore.save();
      return wrapDocument(removed, col);
    }

    static async updateMany(filter, update) {
      const col = localStore.getCollection(collectionName);
      let count = 0;
      for (const item of col) {
        if (matchFilter(item, filter)) {
          Object.assign(item, update, { updatedAt: new Date() });
          count++;
        }
      }
      localStore.save();
      return { modifiedCount: count };
    }

    static async deleteMany(filter = {}) {
      const col = localStore.getCollection(collectionName);
      if (Object.keys(filter).length === 0) {
        col.length = 0;
      } else {
        const remaining = col.filter(item => !matchFilter(item, filter));
        col.length = 0;
        col.push(...remaining);
      }
      localStore.save();
      return { deletedCount: 1 };
    }

    static async countDocuments(filter = {}) {
      const col = localStore.getCollection(collectionName);
      return col.filter(i => matchFilter(i, filter)).length;
    }

    static async create(docOrDocs) {
      const col = localStore.getCollection(collectionName);
      if (Array.isArray(docOrDocs)) {
        const created = [];
        for (const item of docOrDocs) {
          const doc = {
            _id: item._id || generateId(),
            ...item,
            createdAt: item.createdAt || new Date(),
            updatedAt: item.updatedAt || new Date()
          };
          if (modelName === 'User') {
            if (doc.isActive === undefined) doc.isActive = true;
            if (doc.password && !doc.password.startsWith('$2')) {
              const salt = await bcrypt.genSalt(10);
              doc.password = await bcrypt.hash(doc.password, salt);
            }
          }
          col.push(doc);
          created.push(wrapDocument(doc, col));
        }
        localStore.save();
        return created;
      }

      const doc = {
        _id: docOrDocs._id || generateId(),
        ...docOrDocs,
        createdAt: docOrDocs.createdAt || new Date(),
        updatedAt: docOrDocs.updatedAt || new Date()
      };
      if (modelName === 'User') {
        if (doc.isActive === undefined) doc.isActive = true;
        if (doc.password && !doc.password.startsWith('$2')) {
          const salt = await bcrypt.genSalt(10);
          doc.password = await bcrypt.hash(doc.password, salt);
        }
      }
      col.push(doc);
      localStore.save();
      return wrapDocument(doc, col);
    }

    static async aggregate(pipeline = []) {
      let items = [...localStore.getCollection(collectionName)];

      for (const stage of pipeline) {
        if (stage.$match) {
          items = items.filter(i => matchFilter(i, stage.$match));
        } else if (stage.$group) {
          const groupKey = stage.$group._id;
          const groups = {};
          for (const item of items) {
            let keyVal = null;
            if (typeof groupKey === 'string' && groupKey.startsWith('$')) {
              keyVal = getNestedValue(item, groupKey.substring(1));
            } else if (typeof groupKey === 'object') {
              keyVal = JSON.stringify(groupKey);
            }
            const keyStr = String(keyVal);
            if (!groups[keyStr]) {
              groups[keyStr] = { _id: keyVal, count: 0 };
            }
            groups[keyStr].count += 1;
          }
          items = Object.values(groups);
        } else if (stage.$sort) {
          const sortKey = Object.keys(stage.$sort)[0];
          const asc = stage.$sort[sortKey] >= 0;
          items.sort((a, b) => (a[sortKey] > b[sortKey] ? (asc ? 1 : -1) : asc ? -1 : 1));
        }
      }

      return items;
    }
  }

  return MemoryModel;
}
