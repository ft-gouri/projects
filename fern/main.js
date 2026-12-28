const r = require('raylib');

const transformations = [
    { a: 0, b: 0, c: 0, d: 0.16, e: 0, g: 0, p: 0.01 },
    { a: 0.85, b: 0.04, c: -0.04, d: 0.85, e: 0, g: 1.6, p: 0.85 },
    { a: 0.2, b: -0.26, c: 0.23, d: 0.22, e: 0, g: 1.6, p: 0.07 },
    { a: -0.15, b: 0.28, c: 0.26, d: 0.24, e: 0, g: 0.44, p: 0.07 },

    // { a: 0, b: 0, c: 0, d: 0.25, e: 0, g: -0.4, p: 0.02 },
    // { a: 0.95, b: 0.005, c: -0.005, d: 0.93, e: -0.002, g: 0.5, p: 0.84 },
    // { a: 0.035, b: -0.2, c: 0.16, d: 0.04, e: -0.09, g: 0.02, p: 0.07 },
    // { a: -0.04, b: 0.2, c: 0.16, d: 0.04, e: 0.083, g: 0.12, p: 0.07 }
];

function setup() {
    const world = {
        width: 800,
        height: 800,
        x: 0,
        y: 0,
        points: [],
        iterations: 10000,
    };

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(world.width, world.height, 'Barnsley Fern');
    r.SetTargetFPS(60);

    return world;
}

function generatePoints(transformation, world) {
    const nextX =
        transformation.a * world.x +
        transformation.b * world.y +
        transformation.e;

    const nextY =
        transformation.c * world.x +
        transformation.d * world.y +
        transformation.g;

    world.x = nextX;
    world.y = nextY;

    world.points.push({
        x: Math.round(world.width / 2 + world.x * 70),
        y: Math.round(world.height - 10 - world.y * 70),
    });
}

function update(world) {
    for (let i = 0; i < world.iterations; i++) {
        const randomNumber = Math.random();

        let transformation = transformations[3];

        if (randomNumber < 0.01) {
            transformation = transformations[0];
        } else if (randomNumber < 0.86) {
            transformation = transformations[1];
        } else if (randomNumber < 0.93) {
            transformation = transformations[2];
        }

        generatePoints(transformation, world);
    }
}

function draw(world) {
    r.BeginDrawing();
    r.ClearBackground(r.BLACK);

    for (const point of world.points) {
        r.DrawPixel(point.x, point.y, r.GREEN);
    }

    r.EndDrawing();
}

function loop(world) {
    while (!r.WindowShouldClose()) {
        update(world);
        draw(world);
    }
}

function main() {
    const world = setup();
    loop(world);
    r.CloseWindow();
}

main();
