import { EventEmitter } from 'events';

export const SystemEvents = new EventEmitter();

SystemEvents.setMaxListeners(100);
