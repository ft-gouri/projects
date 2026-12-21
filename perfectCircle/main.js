const r = require('raylib');
const o = require('./operation');

const running = function () {
    return !r.WindowShouldClose();
};

const setup = function () {
    const screen = {
        width: 800,
        height: 600,
        fps: 60,
        title: 'Perfect Circle',
    };

    const centre = {
        x: screen.width / 2,
        y: screen.height / 2,
    };

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(screen.width, screen.height, screen.title);
    r.SetTargetFPS(screen.fps);

    const game = o.createGame();

    return { screen, centre, game };
};

const update = function (w) {
    const { game, centre } = w;

    if (r.IsKeyPressed(r.KEY_SPACE)) {
        w.game = o.resetGame();
        return;
    }

    if (r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT) && !game.drawingFinished) {
        o.startDrawing(game, centre);
    }

    if (game.isDrawing && r.IsMouseButtonDown(r.MOUSE_BUTTON_LEFT)) {
        o.recordPoint(game, centre);
    }

    if (game.isDrawing && r.IsMouseButtonReleased(r.MOUSE_BUTTON_LEFT)) {
        o.finishDrawing(game, centre);
    }
};

const draw = function (w) {
    const { game, centre } = w;

    r.BeginDrawing();

    r.ClearBackground(r.BLACK);

    o.drawInstructions(game);
    o.drawCircle(game, centre);
    o.drawScore(game, centre);

    r.EndDrawing();
};

const teardown = function () {
    r.CloseWindow();
};

const main = function () {
    const world = setup();

    while (running()) {
        update(world);
        draw(world);
    }

    teardown();
};

main();
