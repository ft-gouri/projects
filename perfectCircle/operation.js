const r = require('raylib');

const MIN_RADIUS = 30;
const MAX_RADIUS = 250;
const MIN_POINTS = 10;
const POINTS_FOR_CIRCLE_CHECK = 12;
const MAX_RADIUS_VARIATION = 0.2;

const createGame = function () {
    return {
        points: [],
        isDrawing: false,
        drawingFinished: false,
        isComplete: false,
        wrongWay: false,
        startRadius: 0,
        previousAngle: 0,
        totalAngle: 0,
        direction: 0,
        score: 0,
        reverseAngle: 0,
        notQuite: false,
    };
};

const resetGame = function () {
    return createGame();
};

const calculateDistance = function (point1, point2) {
    const differenceX = point2.x - point1.x;
    const differenceY = point2.y - point1.y;

    return Math.sqrt(differenceX * differenceX + differenceY * differenceY);
};

const startDrawing = function (game, centre) {
    const firstPoint = r.GetMousePosition();

    const radius = calculateDistance(firstPoint, centre);

    if (radius < MIN_RADIUS) {
        game.drawingFinished = true;
        game.wrongWay = true;
        return;
    }

    game.points = [firstPoint];

    game.isDrawing = true;
    game.drawingFinished = false;
    game.isComplete = false;
    game.notQuite = false;
    game.wrongWay = false;

    game.startRadius = radius;
    game.totalAngle = 0;
    game.direction = 0;
    game.score = 100;
    game.reverseAngle = 0;

    game.previousAngle = Math.atan2(
        firstPoint.y - centre.y,
        firstPoint.x - centre.x,
    );
};

const calculateRadiusFrom = function (centre) {
    return function (point) {
        return calculateDistance(point, centre);
    };
};

const calculateStandardDeviation = function (points, centre) {
    if (points.length === 0) {
        return 0;
    }
    
    const calculateRadius = calculateRadiusFrom(centre);
    
    const distances = points.map(calculateRadius);
    
    const total = distances.reduce((sum, distance) => sum + distance, 0);
    
    const mean = total / distances.length;
    
    const squaredDifferences = distances.map(
        (distance) => (distance - mean) ** 2,
    );
    
    const totalDifference = squaredDifferences.reduce(
        (sum, difference) => sum + difference,
        0,
    );
    
    return Math.sqrt(totalDifference / distances.length);
};

const isCircle = function (points, centre, totalAngle) {
    if (points.length < POINTS_FOR_CIRCLE_CHECK) {
        return true;
    }
    
    if (Math.abs(totalAngle) < Math.PI) {
        return true;
    }
    
    const standardDeviation = calculateStandardDeviation(points, centre);
    
    const calculateRadius = calculateRadiusFrom(centre);
    
    const distances = points.map(calculateRadius);
    
    const totalRadius = distances.reduce((sum, radius) => sum + radius, 0);
    
    const averageRadius = totalRadius / distances.length;
    
    if (averageRadius === 0) {
        return false;
    }
    
    const variation = standardDeviation / averageRadius;
    
    return variation <= MAX_RADIUS_VARIATION;
};

const isAroundPoint = function (game, centre) {
    if (game.points.length < MIN_POINTS) {
        return false;
    }
    
    const firstPoint = game.points[0];
    
    const lastPoint = game.points[game.points.length - 1];
    
    const firstRadius = calculateDistance(firstPoint, centre);
    
    const lastRadius = calculateDistance(lastPoint, centre);
    
    const closingDistance = calculateDistance(firstPoint, lastPoint);
    
    const completedTurn = Math.abs(game.totalAngle) >= 2 * Math.PI * 0.95;
    
    const closedPath = closingDistance < game.startRadius * 0.3;
    
    const validRadius = firstRadius >= MIN_RADIUS && lastRadius >= MIN_RADIUS;
    
    return completedTurn && closedPath && validRadius;
};

const calculateScore = function (points, centre, startRadius) {
    if (points.length < 2 || startRadius === 0) {
        return 0;
    }
    
    const calculateRadius = calculateRadiusFrom(centre);
    
    const errors = points.map((point) => {
        const radius = calculateRadius(point);
        
        return Math.abs(radius - startRadius) / startRadius;
    });
    
    const totalError = errors.reduce((sum, error) => sum + error, 0);
    
    const averageError = totalError / points.length;
    
    return Math.max(0, 100 * (1 - averageError));
};

function isSamePoint(currentPoint, lastPoint) {
    return currentPoint.x === lastPoint.x && currentPoint.y === lastPoint.y;
}

const hasMouseMoved = function (currentPoint, game) {
    const lastPoint = game.points[game.points.length - 1];
    
    return !isSamePoint(currentPoint, lastPoint);
};

const isOutsideDrawingArea = function (currentPoint, centre) {
    const currentRadius = calculateDistance(currentPoint, centre);
    
    return currentRadius > MAX_RADIUS;
};

const stopDrawing = function (game) {
    game.isDrawing = false;
    game.drawingFinished = true;
    game.wrongWay = true;
};

const calculateCurrentAngle = function (currentPoint, centre) {
    return Math.atan2(currentPoint.y - centre.y, currentPoint.x - centre.x);
};

const calculateAngleDifference = function (currentAngle, previousAngle) {
    let angleDifference = currentAngle - previousAngle;

    if (angleDifference > Math.PI) {
        angleDifference -= 2 * Math.PI;
    }

    if (angleDifference < -Math.PI) {
        angleDifference += 2 * Math.PI;
    }

    return angleDifference;
};

const hasChangedDirection = function (game, angleDifference) {
    if (Math.abs(angleDifference) <= 0.02) {
        return false;
    }

    const currentDirection = Math.sign(angleDifference);

    if (game.direction === 0) {
        game.direction = currentDirection;
        return false;
    }

    if (currentDirection !== game.direction) {
        game.reverseAngle += Math.abs(angleDifference);

        return game.reverseAngle > 0.15;
    }

    game.reverseAngle = 0;

    return false;
};

const updateDrawingAngle = function (game, currentAngle, angleDifference) {
    game.totalAngle += angleDifference;

    game.previousAngle = currentAngle;
};

const updateScore = function (game, centre) {
    game.score = calculateScore(game.points, centre, game.startRadius);
};

const checkDrawingComplete = function (game, centre) {
    if (Math.abs(game.totalAngle) < 2 * Math.PI) {
        return;
    }

    game.isDrawing = false;
    game.drawingFinished = true;

    if (isAroundPoint(game, centre)) {
        game.isComplete = true;
    } else {
        game.notQuite = true;
    }
};

const recordPoint = function (game, centre) {
    if (!game.isDrawing) {
        return;
    }

    const currentPoint = r.GetMousePosition();

    if (!hasMouseMoved(currentPoint, game)) {
        return;
    }

    if (isOutsideDrawingArea(currentPoint, centre)) {
        stopDrawing(game);
        return;
    }

    game.points.push(currentPoint);

    const currentAngle = calculateCurrentAngle(currentPoint, centre);

    const angleDifference = calculateAngleDifference(
        currentAngle,
        game.previousAngle,
    );

    if (hasChangedDirection(game, angleDifference)) {
        stopDrawing(game);
        return;
    }

    updateDrawingAngle(game, currentAngle, angleDifference);

    if (!isCircle(game.points, centre, game.totalAngle)) {
        stopDrawing(game);
        return;
    }

    updateScore(game, centre);

    checkDrawingComplete(game, centre);
};

const finishDrawing = function (game, centre) {
    game.isDrawing = false;
    game.drawingFinished = true;

    if (game.isComplete || game.wrongWay) {
        return;
    }

    if (isAroundPoint(game, centre)) {
        game.isComplete = true;
    } else {
        game.notQuite = true;
    }
};

const calculateColor = function (error) {
    if (error <= 0.03) {
        return { r: 50, g: 255, b: 50, a: 255 };
    }

    if (error <= 0.06) {
        return { r: 180, g: 255, b: 0, a: 255 };
    }

    if (error <= 0.1) {
        return { r: 255, g: 230, b: 0, a: 255 };
    }

    if (error <= 0.15) {
        return { r: 255, g: 140, b: 0, a: 255 };
    }

    return { r: 230, g: 0, b: 0, a: 255 };
};

const drawCircle = function (game, centre) {
    for (let index = 1; index < game.points.length; index++) {
        const previousPoint = game.points[index - 1];

        const currentPoint = game.points[index];

        const previousRadius = calculateDistance(previousPoint, centre);

        const currentRadius = calculateDistance(currentPoint, centre);

        const averageRadius = (previousRadius + currentRadius) / 2;

        const error =
            game.startRadius === 0
                ? 0
                : Math.abs(averageRadius - game.startRadius) / game.startRadius;

        const color = calculateColor(error);

        r.DrawLineEx(previousPoint, currentPoint, 12, color);

        r.DrawCircle(
            Math.round(currentPoint.x),
            Math.round(currentPoint.y),
            6,
            color,
        );
    }

    r.DrawCircle(centre.x, centre.y, 4, r.WHITE);
};

const calculateScoreColor = function (score) {
    if (score >= 90) {
        return { r: 80, g: 255, b: 20, a: 255 };
    }

    if (score >= 80) {
        return { r: 255, g: 190, b: 0, a: 255 };
    }

    if (score >= 65) {
        return { r: 255, g: 120, b: 0, a: 255 };
    }

    return { r: 230, g: 30, b: 20, a: 255 };
};

const drawScore = function (game, centre) {
    if (game.points.length < 2 || game.wrongWay) {
        return;
    }

    const scoreText = game.score.toFixed(1).split('.');

    const wholeNumber = scoreText[0];

    const decimalNumber = scoreText[1] + '%';

    const fontSize = 55;

    const gap = 10;

    const wholeWidth = r.MeasureText(wholeNumber, fontSize);

    const y = centre.y - fontSize / 2;

    const color = calculateScoreColor(game.score);

    r.DrawText(wholeNumber, centre.x - gap - wholeWidth, y, fontSize, color);

    r.DrawText(decimalNumber, centre.x + gap, y, fontSize, color);
};

const drawInstructions = function (game) {
    r.DrawText('PERFECT CIRCLE', 310, 30, 25, r.WHITE);

    if (game.wrongWay) {
        r.DrawText('NOT A CIRCLE!', 330, 90, 23, r.RED);
    } else if (game.notQuite) {
        r.DrawText('NOT QUITE!', 330, 90, 23, r.RED);
    } else if (game.isComplete) {
        r.DrawText('CIRCLE COMPLETE!', 280, 90, 23, r.WHITE);
    } else if (game.isDrawing) {
        r.DrawText('KEEP GOING...', 325, 90, 18, r.WHITE);
    } else if (!game.drawingFinished) {
        r.DrawText('DRAW A CIRCLE AROUND THE DOT', 245, 90, 18, r.WHITE);
    }

    if (game.drawingFinished) {
        r.DrawText('PRESS SPACE TO TRY AGAIN', 290, 550, 18, r.WHITE);
    }
};

module.exports = {
    createGame,
    resetGame,
    startDrawing,
    recordPoint,
    finishDrawing,
    calculateDistance,
    calculateStandardDeviation,
    isCircle,
    isAroundPoint,
    calculateScore,
    drawCircle,
    drawScore,
    drawInstructions,
};
