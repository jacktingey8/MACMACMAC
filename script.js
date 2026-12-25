const tiles = [...document.querySelectorAll('.tile')];
const blocks = document.querySelectorAll('.Oblock, .Xblock');
const pushButtons = document.querySelectorAll(
    '.pushdown, .pushup, .pushleft, .pushright'
);
const Oside = document.getElementById('Xsidebar');
const Xside = document.getElementById('Xsidebar');
const turnCounter = document.getElementById('turnCounter');
const turnImages = [`<img src="media/square.png">'s Turn`,`<img src="media/triangle.png">'s Turn`];
let turns = 1
let highlightedTiles = [];
let selectedBlock = null;
let playerTurn = 1 //square is 1, Tri is 0

function getTile(x, y) {
    return document.getElementById(`t${x}${y}`);
}

function getCoord(tile) {
    const [x, y] = tile.id.slice(1).split('').map(Number);
    return [x, y];
}

function getLine(axis, direction) {
    const line = [];

    for (let position = 1; position <= 9; position++) {
        const x =
            direction === 'left' || direction === 'right'? position: axis;

        const y =
            direction === 'up' || direction === 'down'? position: axis;

        line.push(getTile(x, y));
    }

    return line;
}

function shiftLine(axis, direction) {
    const line = getLine(axis, direction);
    const contents = line.map(tile => [...tile.children]);

    const amount =
        direction === 'right' || direction === 'up'? 1: -1;

    line.forEach((tile, index) => {
        const sourceIndex = (index - amount + 9) % 9;

        tile.replaceChildren(...contents[sourceIndex]);

        tile.classList.toggle(
            'occupied',
            tile.children.length > 0
        );
    });
}

pushButtons.forEach(button => {
    button.addEventListener('click', () => {
        const [, direction, axis] = button.id.split('-');

        shiftLine(Number(axis), direction);
        endTurn();
    });
});

blocks.forEach(block => {
    block.addEventListener('click', () => {
        if (selectedBlock) {
            selectedBlock.style.border = '';
        }

        selectedBlock = block;
        selectedBlock.style.border = '2px solid red';
        highlightTiles()
    });
});

function highlightTiles() {
    const filledTiles = tiles.filter(
        tile => tile.children.length > 0
    );

    const surroundings = [
        [-1, 0],
        [-1, 1],
        [-1, -1],
        [1, 0],
        [1, 1],
        [1, -1],
        [0, -1],
        [0, 1]
    ];

    for (const tile of filledTiles) {
        const coords = getCoord(tile);
        if(tile.style.border === '2px solid red'){continue}

        for (const direction of surroundings) {
            const x = coords[0] + direction[0];
            const y = coords[1] + direction[1];

            if (x < 1 || x > 9 || y < 1 || y > 9) {
                continue;
            }

            const adjacentTile = getTile(x, y);

            if (adjacentTile && adjacentTile.children.length === 0
            ) {
                adjacentTile.style.border = '2px solid red';
                highlightedTiles.push(adjacentTile);
                console.log(adjacentTile)
            }
        }
    }
}

function removehighlights() {
    for (const tile of highlightedTiles) {
        tile.style.border = '';
        console.log(tile)
    }

    highlightedTiles = [];
}

tiles.forEach(tile => {
    tile.addEventListener('click', () => {
        if (!selectedBlock || tile.children.length > 0 || tile.style.border !== '2px solid red') {
            return;
        }

        tile.appendChild(selectedBlock);
        tile.classList.add('occupied');

        selectedBlock.style.border = '';
        removehighlights();
        selectedBlock = null;
        endTurn()


    });
});

function checkGroups() {
    const visited = [];
    const groups = [];

    const filledTiles = tiles.filter(
        tile => tile.children.length > 0
    );

    const filledTileCoords = filledTiles.map(
        tile => getCoord(tile)
    );

    filledTileCoords.forEach(tile => {
        if (visited.some(coord => sameCoord(coord, tile))) {
            return;
        }

        const seen = [];

        checkSurroundings(seen, visited, tile);

        groups.push(seen);
    });

    return groups
    
}

function sameCoord(first, second) {
    return first[0] === second[0] &&
           first[1] === second[1];
}

function checkSurroundings(seen, visited, tile) {
    if (visited.some(coord => sameCoord(coord, tile))) {
        return;
    }

    seen.push(tile);
    visited.push(tile);

    const surroundings = [
        [tile[0] - 1, tile[1]],
        [tile[0] - 1, tile[1] + 1],
        [tile[0] - 1, tile[1] - 1],
        [tile[0] + 1, tile[1]],
        [tile[0] + 1, tile[1] + 1],
        [tile[0] + 1, tile[1] - 1],
        [tile[0], tile[1] - 1],
        [tile[0], tile[1] + 1]
    ];

    surroundings.forEach(coord => {
        if (
            coord[0] < 1 || coord[0] > 9 ||
            coord[1] < 1 || coord[1] > 9
        ) {
            return;
        }

        const surroundingTile = getTile(coord[0], coord[1]);

        if (
            surroundingTile.children.length > 0 &&
            !visited.some(item => sameCoord(item, coord))
        ) {
            checkSurroundings(seen, visited, coord);
        }
    });
}

function Bounce(groups) {


    if (groups.length === 1) {
        return;
    }

    const keep = Math.max(
        ...groups.map(group => group.length)
    );

    const smaller = groups.filter(
        group => group.length !== keep
    );

  
    
    smaller.forEach(group => {
    group.forEach(coord => {
        const raw = getTile(coord[0], coord[1]);
        const block = raw.children[0];

        if (!block) {
            return;
        }

        if (block.classList.contains('Oblock')) {
            document.querySelector('#Osidebar').appendChild(block);
        } else if (block.classList.contains('Xblock')) {
            document.querySelector('#Xsidebar').appendChild(block);
        }

        raw.classList.remove('occupied');
    });
});
};

function checkWin(groups) {
    for (const group of groups) {
        for (const block of group) {
            console.log(block)
            const tile = getTile(block[0], block[1]);
            const piece = tile.children[0];

            if (!piece) {
                continue;
            }

            const team = piece.classList.contains('Oblock')? 'Oblock': 'Xblock';

            if (winWorker(block, team)) {
                console.log(team, 'WIN');
                return true;
            }
        }
    }

    return false;
}

function winWorker(block, team) {
    const directions = [
        [1, 0],   // horizontal
        [0, 1],   // vertical
        [1, 1],   // diagonal
        [1, -1]   // diagonal
    ];

    return directions.some(([xDirection, yDirection]) => {
        const forward = countDirection(
            block,
            xDirection,
            yDirection,
            team
        );

        const backward = countDirection(
            block,
            -xDirection,
            -yDirection,
            team
        );

        return forward + backward + 1 >= 4;
    });
}

function countDirection(block, xDirection, yDirection, team) {
    let count = 0;
    let x = block[0] + xDirection;
    let y = block[1] + yDirection;

    while (x >= 1 && x <= 9 && y >= 1 && y <= 9) {
        const tile = getTile(x, y);
        const piece = tile.children[0];

        if (!piece || !piece.classList.contains(team)) {
            break;
        }

        count++;
        x += xDirection;
        y += yDirection;
    }

    return count;
}

function endTurn(){
    const groups = checkGroups();
    playerTurn = turns%2;
    turnCounter.innerHTML = turnImages[playerTurn]
    turns++;
    if (groups.length>1){Bounce(groups)}
    else {checkWin(groups)}
    
}