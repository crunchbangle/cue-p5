// the aim here is to extract the positioning calculations and separate them from the painting
// stuff, so we can easily repaint the table, but move the balls.
// also need a ball object. Maybe a pocket object too. And cushion objects.
// finally, want to be able to configure any size of table.

class Size {
  constructor(w, h){
    this.width = w;
    this.height = h
  }
}


class Vector {
  constructor(x, y){
    this.x = x;
    this.y = y;
  }
}

class Colour {
  constructor(r, g, b){
    this.r = r;
    this.g = g;
    this.b = b;
  }
}

class Ball {
  constructor(x, y, d, colour, label, vx=0, vy=0){
    this.x = x;
    this.y = y;
    this.d = d;
    this.colour = colour;
    this.label = label;
    this.vx = 0;
    this.vy = 0;
  }
  move(){
    this.x += this.vx;
    this.y += this.vy;
  }
  paint(){
    fill(this.colour.r, this.colour.g, this.colour.b);
    circle(this.x, this.y, this.d);
  }
  strike(vx, vy){
    this.vx = vx;
    this.vy = vy;
  }
}

class Table {
  // needs width, height, scale
  // ie width and height in inches and pixels per inch
  constructor(lengthInches, pixelsPerTableInch){
    this.tableLength = lengthInches * pixelsPerTableInch;
    this.tableWidth = this.tableLength/2;
    this.railWidth = pixelsPerTableInch * 5;
    this.cushionWidth = pixelsPerTableInch * 2;
    
    this.pocketDiameter = pixelsPerTableInch * ( 4 + 5/8 ); // 4 5/8 "
    this.ballDiameter = this.pocketDiameter/2; // ball is half the pocket size
    this.pocketFitting = this.railWidth*2; // the metal bit around each pocket
    this.dLine = this.tableLength/5;
    this.spotX = this.tableLength * 3/4;
    this.spotY = this.tableWidth * 1/2;
    this.blackSpotX = this.tableLength * 10/11;
    this.blueSpotX = this.tableLength/2;
    this.spotD = this.tableLength / 200;
    this.dSize = this.tableWidth / 3;

    this.railAndCushion = this.railWidth+this.cushionWidth;
    
    this.setDefaultColours();
    this.balls = [];
  }
  
  setDefaultColours(){
    this.railColour = new Colour(180, 140, 90);
    this.pocketColour = new Colour(180, 180, 180);
    this.feltColour = new Colour(60, 120, 80);
    this.cushionColour = new Colour(90, 180, 120);
    this.markingsColour = new Colour(200, 200, 200);
    this.holeColour = new Colour(0,0,0);
    this.blackBallColour = new Colour(20,20,20);
    this.redBallColour = new Colour(200, 40, 20);
    this.yellowBallColour = new Colour(200, 160, 20);
    this.cueBallColour = new Colour(200, 200, 200);
    
    this.pinkBallColour = new Colour(200, 160, 160);
    this.blueBallColour = new Colour(60, 40, 160);
    this.brownBallColour = new Colour(100, 60, 20);
    this.greenBallColour = new Colour(40, 160, 40);
  }
  
  fill(colour){
    fill(colour.r, colour.g, colour.b)
  }
  
  background(colour){
    background(colour.r, colour.g, colour.b)
  }
  
  stroke(colour){
    stroke(colour.r, colour.g, colour.b)
  }
  
  drawBase(){
    // todo: draw the rails and pocket fittings needed in setup
    
      // set the background to the pocket cover colour, as this makes the fewest shapes necessary
    this.background(this.pocketColour); 

    // set a beige/brown colour for the rails
    this.fill(this.railColour);
    // and make three rectangles that cut off the metal
    const sideRailLength = this.tableLength/2-this.pocketFitting;
    rect(this.pocketFitting/2, -this.railAndCushion, 
         sideRailLength, this.tableWidth+2*this.railAndCushion);
    rect(sideRailLength+this.pocketFitting*3/2, -this.railAndCushion, 
         sideRailLength, this.tableWidth+2*this.railAndCushion); 
    rect(-this.railAndCushion, this.pocketFitting/2, 
         this.tableLength+2*this.railAndCushion, this.tableWidth-this.pocketFitting); 

  }
  
  drawTable(){
    // todo: draw the felt, cushions, pockets and markings needed in draw
    
    // set a nice green colour for the felt
    this.fill(this.feltColour);
    // and we'll add the felt on top
    rect(-this.cushionWidth, 
         -this.cushionWidth, 
         this.tableLength+2*this.cushionWidth, 
         this.tableWidth+2*this.cushionWidth, 
         this.cushionWidth); 

    // markings
    strokeWeight(1); // todo: consider scaling?
    this.stroke(this.markingsColour); // white-ish
    line(this.dLine, 0, this.dLine, this.tableWidth);
    noFill();
    arc(this.dLine, this.tableWidth/2, this.dSize, this.dSize, PI/2, PI*3/2)

    strokeWeight(0);

    // todo: extract markings to poolMarkings and snookerMarkings methods
    this.fill(this.markingsColour);
    circle(this.spotX, this.spotY, this.spotD);
    circle(this.blackSpotX, this.spotY, this.spotD);
    circle(this.blueSpotX, this.spotY, this.spotD);
    circle(this.dLine, this.spotY, this.spotD);
    circle(this.dLine, this.dSize, this.spotD);
    circle(this.dLine, this.dSize*2, this.spotD);
    

    // draw the cushions on next...
    var cushionShift = this.pocketDiameter/3.5;
    this.fill(this.cushionColour)
    quad(-this.cushionWidth, cushionShift,
        0, this.cushionWidth+cushionShift,
        0, this.tableWidth-this.cushionWidth-cushionShift,
        -this.cushionWidth, this.tableWidth-cushionShift);
    quad(this.tableLength+this.cushionWidth, cushionShift,
        this.tableLength, this.cushionWidth+cushionShift,
        this.tableLength, this.tableWidth-this.cushionWidth-cushionShift,
        this.tableLength+this.cushionWidth, this.tableWidth-cushionShift);

    quad(cushionShift, -this.cushionWidth, 
        this.cushionWidth+cushionShift, 0,
        this.tableLength/2-this.cushionWidth-this.pocketDiameter/2, 0,
        this.tableLength/2-this.pocketDiameter/2, -this.cushionWidth);
    quad(this.tableLength-cushionShift, -this.cushionWidth, 
        this.tableLength-this.cushionWidth-cushionShift, 0,
        this.tableLength/2+this.cushionWidth+this.pocketDiameter/2, 0,
        this.tableLength/2+this.pocketDiameter/2, -this.cushionWidth);

    quad(cushionShift, this.tableWidth+this.cushionWidth, 
        this.cushionWidth+cushionShift, this.tableWidth,
        this.tableLength/2-this.cushionWidth-this.pocketDiameter/2, this.tableWidth,
        this.tableLength/2-this.pocketDiameter/2, this.tableWidth+this.cushionWidth);
    quad(this.tableLength-cushionShift, this.tableWidth+this.cushionWidth, 
        this.tableLength-this.cushionWidth-cushionShift, this.tableWidth,
        this.tableLength/2+this.cushionWidth+this.pocketDiameter/2, this.tableWidth,
        this.tableLength/2+this.pocketDiameter/2, this.tableWidth+this.cushionWidth);

    // add holes...
    this.fill(this.holeColour); // black
    circle(0, 0, this.pocketDiameter);
    circle(this.tableLength/2, -this.cushionWidth, this.pocketDiameter);
    circle(this.tableLength, 0, this.pocketDiameter);
    circle(0, this.tableWidth, this.pocketDiameter);
    circle(this.tableLength/2, this.tableWidth+this.cushionWidth, this.pocketDiameter);
    circle(this.tableLength, this.tableWidth, this.pocketDiameter);

  }
  
  setStartingPoolBalls(){
    // todo: generate the definitions for balls at the start of a pool game

    // balls
    // for pool, the black ball goes on the spot
    // the other balls are in rows, sqrt(3/2) of a diameter away from each other
    const row = this.ballDiameter * Math.sqrt(3)/2;
    
    this.balls = [new Ball(
      this.dLine-this.ballDiameter, 
      this.tableWidth/2-this.ballDiameter*2, 
      this.ballDiameter,
      this.cueBallColour,
      'cueBall'
    )];

    // not the most efficient way, but easy to see where the stuff comes from...
    var poolTriangle = [
          'r',
         'y r',
        'r b y',
       'y r y r',
      'r y r y y'
    ];  
    // we'll use this array to position the balls in a loop...

    var ballX = this.spotX - 2*row;
    var ballY = this.spotY;

    for(var i=0; i<poolTriangle.length; i++){
      var textRow = poolTriangle[i];
      var labels = textRow.split(' '); // split the strings by the spaces
      // now balls is an array of 'r', 'y' and 'b'
      for(var j=0; j<labels.length; j++){
        var y = ballY - j*this.ballDiameter;
        var label = labels[j];
        var colour = label === 'r' ? this.redBallColour
            : label === 'y' ? this.yellowBallColour
            : this.blackBallColour;
        this.balls.push(new Ball(ballX, ballY-j*this.ballDiameter, this.ballDiameter, colour, label))
      }

      ballY += this.ballDiameter/2;
      ballX += row;
    }
  }
  
  setStartingSnookerBalls(){
    const row = this.ballDiameter * Math.sqrt(3)/2;
    
    this.balls = [new Ball(
      this.dLine-this.ballDiameter, 
      this.tableWidth/2-this.ballDiameter*2, 
      this.ballDiameter,
      this.cueBallColour,
      'cueBall'
    )];

    // not the most efficient way, but easy to see where the stuff comes from...
    var snookerTriangle = [
          'r',
         'r r',
        'r r r',
       'r r r r',
      'r r r r r'
    ];  
    // we'll use this array to position the balls in a loop...

    var ballX = this.spotX + this.ballDiameter;
    var ballY = this.spotY;

    for(var i=0; i<snookerTriangle.length; i++){
      var textRow = snookerTriangle[i];
      var labels = textRow.split(' '); // split the strings by the spaces
      // now balls is an array of 'r', 'y' and 'b'
      for(var j=0; j<labels.length; j++){
        var y = ballY - j*this.ballDiameter;
        var label = labels[j];
        var colour = label === 'r' ? this.redBallColour
            : label === 'y' ? this.yellowBallColour
            : this.blackBallColour;
        this.balls.push(new Ball(ballX, ballY-j*this.ballDiameter, this.ballDiameter, colour, label))
      }

      ballY += this.ballDiameter/2;
      ballX += row;
    }
  
    this.balls.push(new Ball(this.spotX, this.spotY, this.ballDiameter, this.pinkBallColour, 'pink'));
    this.balls.push(new Ball(this.blackSpotX, this.spotY, this.ballDiameter, this.blackBallColour, 'black'));
    this.balls.push(new Ball(this.blueSpotX, this.spotY, this.ballDiameter, this.blueBallColour, 'blue'));
    this.balls.push(new Ball(this.dLine, this.dSize, this.ballDiameter, this.greenBallColour, 'green'));
    this.balls.push(new Ball(this.dLine, this.spotY, this.ballDiameter, this.brownBallColour, 'brown'));
    this.balls.push(new Ball(this.dLine, this.dSize*2, this.ballDiameter, this.yellowBallColour, 'yellow'));
  }
  
  drawBalls(){
    strokeWeight(0);
    for(const ball of this.balls){
      this.fill(ball.colour);
      circle(ball.x, ball.y, ball.d);
    }
  }
  
  getCueBall(){
    return this.balls.filter(x => x.label == "cueBall")[0]
  }
  
  strikeCue(angle, velocity){
    const vx = this.ballDiameter * velocity * Math.cos(angle);
    const vy = this.ballDiameter * velocity * Math.sin(angle);
    this.getCueBall().strike(vx, vy);
  }
  
  moveBalls(){
    for(const ball of this.balls){
      ball.move();
    }
  }
  
  getTotalSize(){
    // return the total size including the rails and cushions
    return new Size(
      table.tableLength + table.railAndCushion*2, 
      table.tableWidth + table.railAndCushion*2
    );
  }
  getTranslation(){
    // todo: calculate and perform the translation of the origin onto the table corner
    return new Vector(this.railAndCushion, this.railAndCushion);
  }
}

var table, totalSize, translation, balls;

function setup() {

  // lets do an 8' pool table with 1 inch = 8 pixels...
  table = new Table(12*8, 8);
  totalSize = table.getTotalSize();
  translation = table.getTranslation();

  // the canvas needs to fit the table plus the cushions and rails on both sides...
  createCanvas(totalSize.width, totalSize.height);
  
  // first, we'll translate the coordinate system, so we keep the inside part of our table starting at zero...
  translate(translation.x, translation.y);
  
  // we won't use any outlines for our shapes...
  strokeWeight(0)
  
  table.drawBase();
  
  //table.setStartingPoolBalls();
  table.setStartingSnookerBalls();
  
  table.strikeCue(0.5, 0.5);
}

function draw() {
  translate(translation.x, translation.y);
  table.drawTable();
  
  table.moveBalls();
  
  table.drawBalls()
}