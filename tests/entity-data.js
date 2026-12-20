import { describe, expect, test } from '@jest/globals';
import entityToData from './../src/server/core/network-entities/entity-parser.js';

// Server -> client entity data, rebuilt by the engine's own hierarchy loader (what the client does on
// _networkEntities:create). Each case sets non-default values; every one must come back. Catches fields the schema in
// entity-parser.js misses or sends in the wrong shape after a PlayCanvas upgrade.
const cases = () => ({
    camera: { toneMapping: 3, gammaCorrection: 0, aperture: 8, shutter: 1 / 250, sensitivity: 400, scissorRect: new pc.Vec4(0.1, 0.2, 0.5, 0.6), projectionOffset: new pc.Vec2(0.01, -0.02), renderSceneDepthMap: true, renderSceneColorMap: true, clearColor: new pc.Color(0.1, 0.2, 0.3, 0.4), rect: new pc.Vec4(0, 0, 0.5, 0.5), fov: 70, horizontalFov: true, aspectRatioMode: 1, aspectRatio: 2, layers: [0, 1] },
    collision: { type: 'capsule', radius: 0.2, height: 1.3, axis: 0, convexHull: true, linearOffset: new pc.Vec3(0.1, 0.2, 0.3), angularOffset: new pc.Quat().setFromEulerAngles(10, 20, 30) },
    rigidbody: { type: 'kinematic', mass: 3, gravityScale: 0.5, linearFactor: new pc.Vec3(1, 0, 1), friction: 0.3, group: 4, mask: 8 },
    light: { type: 'spot', color: new pc.Color(1, 0.5, 0.25), intensity: 2, affectSpecularity: false, shadowIntensity: 0.4, penumbraSize: 2, penumbraFalloff: 1.5, shadowSamples: 8, cascadeBlend: 0.2, volumetricScattering: 0.3, cookieScale: new pc.Vec2(2, 3), innerConeAngle: 20, outerConeAngle: 40 },
    render: { type: 'box', shadowCascadeMask: 3, castShadows: false, customAabb: new pc.BoundingBox(new pc.Vec3(1, 2, 3), new pc.Vec3(4, 5, 6)) },
    screen: { priority: 5, screenSpace: true, referenceResolution: new pc.Vec2(800, 600) },
    scrollview: { mouseWheelSensitivity: new pc.Vec2(2, 3), dragThreshold: 15 },
    particlesystem: { useFog: false, useTonemap: false, wrap: true, wrapBounds: new pc.Vec3(1, 2, 3), intensity: 2, stretch: 0.5, emitterExtents: new pc.Vec3(2, 2, 2) },
    anim: { speed: 1.5, activate: false, normalizeWeights: true },
    sound: { volume: 0.5, pitch: 1.2, positional: false },
    zone: { size: new pc.Vec3(2, 3, 4) }
});

const round = (n) => Math.round(n * 1e4) / 1e4;
function plain(v) {
    if (v === null || v === undefined || typeof v !== 'object') return typeof v === 'number' ? round(v) : v;
    if (Array.isArray(v)) return v.map(plain);
    if (v instanceof pc.BoundingBox) return [...plain(v.center), ...plain(v.halfExtents)];
    if (v instanceof pc.Color) return [v.r, v.g, v.b, v.a].map(round);
    return ['x', 'y', 'z', 'w'].filter((k) => k in v).map((k) => round(v[k]));
}

export const entityData = () => {
    describe('Entity data', () => {
        for (const [name, props] of Object.entries(cases())) {
            test(`${name} survives the trip to a client`, () => {
                const app = pc.AppBase.getApplication();
                const source = new pc.Entity('source');
                app.root.addChild(source);
                const { customAabb, ...init } = props;
                source.addComponent(name, init);
                if (customAabb) source[name].customAabb = customAabb;

                const data = entityToData(source);
                data.resource_id = 'copy-' + name;
                data.parent = null;
                const wire = JSON.parse(JSON.stringify({ entities: { [data.resource_id]: data } }));
                const copy = app.loader.getHandler('hierarchy').open('', wire);

                try {
                    for (const key of Object.keys(props)) {
                        expect([key, plain(copy[name][key])]).toEqual([key, plain(source[name][key])]);
                    }
                } finally {
                    source.destroy();
                    copy.destroy();
                }
            });
        }
    });
};
