import mongoose from 'mongoose';
import { isMemoryMode } from '../config/db.js';
import { createMemoryModel } from '../config/inMemoryStore.js';

// Cache memory models
const memoryModels = {};

export function getModelProxy(modelName, mongooseModel) {
  return new Proxy(mongooseModel, {
    get(target, prop) {
      if (isMemoryMode) {
        if (!memoryModels[modelName]) {
          memoryModels[modelName] = createMemoryModel(modelName);
        }
        return memoryModels[modelName][prop];
      }
      return target[prop];
    },
    construct(target, args) {
      if (isMemoryMode) {
        if (!memoryModels[modelName]) {
          memoryModels[modelName] = createMemoryModel(modelName);
        }
        return new memoryModels[modelName](...args);
      }
      return new target(...args);
    }
  });
}
