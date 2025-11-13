
const tableLength = 8 * 12 * 8; // 8' = 768 pixels
const tableWidth = tableLength/2; // 4' = 384 pixels
const railWidth = 5 * 8; // 5" = 40 pixels
const cushionWidth = 2 * 8; // 2" = 16 pixels
const pocketDiameter = 4 * 8 + 5; // 4 5/8 " = 37 pixels
const ballDiameter = pocketDiameter/2; // ball is half the pocket size
const pocketFitting = railWidth*2; // the metal bit around each pocket
const dLine = tableLength/5;
const spotX = tableLength * 3/4;
const spotY = tableWidth * 1/2;
const spotD = tableLength / 200;
const dSize = tableWidth / 3;

const railAndCushion = railWidth+cushionWidth;

function setup() {
  // lets do an 8' pool table with 1 inch = 8 pixels...
  
  // the canvas needs to fit the table plus the cushions and rails on both sides...
  createCanvas(tableLength + railAndCushion*2, tableWidth + railAndCushion*2);
  
}

function draw() {
  // first, we'll translate the coordinate system, so we keep the inside part of our table starting at zero...
  translate(railAndCushion, railAndCushion);
  
  // we won't use any outlines for our shapes...
  strokeWeight(0)
  
  // set the background to the pocket cover colour, as this makes the fewest shapes necessary
  background(180, 180, 180); 
  
  // set a beige/brown colour for the rails
  fill(180, 140, 90);
  // and make three rectangles that cut off the metal
  const sideRailLength = tableLength/2-pocketFitting;
  rect(pocketFitting/2, -railAndCushion, sideRailLength, tableWidth+2*railAndCushion);
  rect(sideRailLength+pocketFitting*3/2, -railAndCushion, sideRailLength, tableWidth+2*railAndCushion); 
  rect(-railAndCushion, pocketFitting/2, tableLength+2*railAndCushion, tableWidth-pocketFitting); 
  
  
  // set a nice green colour for the felt
  fill(60, 120, 80);
  // and we'll add the felt on top
  rect(-cushionWidth, -cushionWidth, tableLength+2*cushionWidth, tableWidth+2*cushionWidth, cushionWidth); 
  
  // markings
  strokeWeight(1);
  stroke(200); // white-ish
  line(dLine, 0, dLine, tableWidth);
  noFill();
  arc(dLine, tableWidth/2, dSize, dSize, PI/2, PI*3/2)
  
  strokeWeight(0);
  
  fill(200);
  circle(spotX, spotY, spotD)
  // for snooker, the black ball spot is at 1/11th the table length
  
  // balls
  // for pool, the black ball goes on the spot
  // the other balls are in rows, sqrt(3/2) of a diameter away from each other
  const row = ballDiameter * Math.sqrt(3)/2;
  
  //       r
  //      y r
  //     r b y
  //    y r y r
  //   r y r y y
  
  var poolTriangle = [
        'r',
       'y r',
      'r b y',
     'y r y r',
    'r y r y y'
  ];  
  // we'll use this array to position the balls in a loop...
  
  var ballX = spotX - 2*ballDiameter;
  var ballY = spotY;
  
  for(var i=0; i<poolTriangle.length; i++){
    var textRow = poolTriangle[i];
    var balls = textRow.split(' '); // split the strings by the spaces
    // now balls is an array of 'r', 'y' and 'b'
    for(var j=0; j<balls.length; j++){
      var y = ballY - j*ballDiameter;
      if(balls[j] === 'r'){
        fill(200, 40, 20);
      } 
      else if (balls[j] === 'y') {
        fill(200, 160, 20);
      }
      else {
        fill(20);
      }
      circle(ballX, y, ballDiameter);
    }
    
    ballY += ballDiameter/2;
    ballX += row;
  }
  
  
  // draw the cushions on next...
  var cushionShift = pocketDiameter/3.5;
  fill(90, 180, 120)
  quad(-cushionWidth, cushionShift,
      0, cushionWidth+cushionShift,
      0, tableWidth-cushionWidth-cushionShift,
      -cushionWidth, tableWidth-cushionShift);
  quad(tableLength+cushionWidth, cushionShift,
      tableLength, cushionWidth+cushionShift,
      tableLength, tableWidth-cushionWidth-cushionShift,
      tableLength+cushionWidth, tableWidth-cushionShift);
  
  quad(cushionShift, -cushionWidth, 
      cushionWidth+cushionShift, 0,
      tableLength/2-cushionWidth-pocketDiameter/2, 0,
      tableLength/2-pocketDiameter/2, -cushionWidth);
  quad(tableLength-cushionShift, -cushionWidth, 
      tableLength-cushionWidth-cushionShift, 0,
      tableLength/2+cushionWidth+pocketDiameter/2, 0,
      tableLength/2+pocketDiameter/2, -cushionWidth);
  
  quad(cushionShift, tableWidth+cushionWidth, 
      cushionWidth+cushionShift, tableWidth,
      tableLength/2-cushionWidth-pocketDiameter/2, tableWidth,
      tableLength/2-pocketDiameter/2, tableWidth+cushionWidth);
  quad(tableLength-cushionShift, tableWidth+cushionWidth, 
      tableLength-cushionWidth-cushionShift, tableWidth,
      tableLength/2+cushionWidth+pocketDiameter/2, tableWidth,
      tableLength/2+pocketDiameter/2, tableWidth+cushionWidth);
  
  // add holes...
  fill(0); // black
  circle(0, 0, pocketDiameter);
  circle(tableLength/2, -cushionWidth, pocketDiameter);
  circle(tableLength, 0, pocketDiameter);
  circle(0, tableWidth, pocketDiameter);
  circle(tableLength/2, tableWidth+cushionWidth, pocketDiameter);
  circle(tableLength, tableWidth, pocketDiameter);
  
  // cue ball
  fill(200);
  circle(dLine-ballDiameter, tableWidth/2-ballDiameter*2, ballDiameter);
  
}