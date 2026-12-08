const locations = document.querySelectorAll('.location');
const spaces = [];
let coins = 0;

class Space {
    constructor(element) {
        this.element = element;
        this.coord = element.id; 
        this.coords = element.id.split(''); 
        this.X = element.id.split('')[1]; 
        this.Y = element.id.split('')[2];
        this.occupied = false;
        this.team = null;
    }
}

function getSpaces() {
    locations.forEach(location => {
        const space = new Space(location);
        spaces.push(space);
    });
}

class Block {
    constructor(name, img, team) {
        this.name = name;
        this.img = img;
        this.team = team;
    }
}


getSpaces();

for (const space of spaces) {
    console.log(space.coord);
    console.log(space.X);
    console.log(space.Y);
}

