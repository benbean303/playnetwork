import * as timers from 'node:timers';
import { HTMLCanvasElement } from '@playcanvas/canvas-mock/src/index.mjs';

import * as pc from 'playcanvas';

// The server runs in Node, but these tests run it in Jest's jsdom environment (the client is the browser build), whose
// timers are browser ones: no setImmediate, and setTimeout returns a number with no unref(). node-redis needs both.
global.setImmediate = timers.setImmediate;
global.clearImmediate = timers.clearImmediate;
global.setTimeout = timers.setTimeout;
global.clearTimeout = timers.clearTimeout;
global.setInterval = timers.setInterval;
global.clearInterval = timers.clearInterval;
global.pc = pc;

const canvas = new HTMLCanvasElement(100, 100);
canvas.id = -1;
const app = new pc.Application(canvas, { graphicsDevice: new pc.NullGraphicsDevice(canvas) });
app.autoRender = false;
app.start();
