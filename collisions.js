// the aim here is to extract the positioning calculations and separate them from the painting
// stuff, so we can easily repaint the table, but move the balls.
// also need a ball object. Maybe a pocket object too. And cushion objects.
// finally, want to be able to configure any size of table.


const CollisionType = Object.freeze({
    NONE: 0,
    X_REFLECTION: 1,
    Y_REFLECTION: 2,
    XY_REFLECTION: 3,
    MINUS_XY_REFLECTION: 4,
    CORNER_1: 5,
    CORNER_2: 6
});
const CollisionTypeName = ["none", "x-refl", "y-refl", "x=y refl", "-x=y refl", "corner 1", "corner 2"]

class Collision {
  constructor(collisionType, overlap){
    this.type = collisionType;
    this.overlap = overlap;
  }
  isCollision(){
    return this.type != CollisionType.NONE;
  }
}

const NO_COLLISION = new Collision(CollisionType.NONE, 0);
  
function distance(x1, y1, x2, y2){
  const dx = x2-x1;
  const dy = y2-y1;
  if(dx === 0) return Math.abs(dy);
  if(dy === 0) return Math.abs(dx);
  return Math.sqrt(dx*dx + dy*dy);
}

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
  magnitude(){
    if(this.x === 0) return Math.abs(this.y);
    if(this.y === 0) return Math.abs(this.x);
    return Math.sqrt(this.x*this.x + this.y*this.y);
  }
  angle(){
    return Math.atan2(this.y, this.x)
  }
  toPolar(){
    return new Polar(this.magnitude(), this.angle());
  }
  rotate(angle){
    const p = this.toPolar();
    p.rotate(angle);
    const c = p.toCart();
    this.x = c.x;
    this.y = c.y;
  }
}

class Polar {
  constructor(magnitude, angle){
    this.magnitude = magnitude;
    this.angle = angle
  }
  rotate(angle){
    this.angle += angle;
  }
  toCart(){
    return new Vector(this.magnitude*Math.cos(this.angle), this.magnitude*Math.sin(this.angle));
  }
}

class Colour {
  constructor(r, g, b){
    this.r = r;
    this.g = g;
    this.b = b;
  }
}

class Cushion {
  constructor(x1, y1, x2, y2, x3, y3, x4, y4, label){
    this.x1 = x1;
    this.y1 = y1;
    this.x2 = x2;
    this.y2 = y2;
    this.x3 = x3;
    this.y3 = y3;
    this.x4 = x4;
    this.y4 = y4;
    this.label = label;
  }
  
  reversePoints(){
    [this.x1, this.x4] = [this.x4, this.x1];
    [this.y1, this.y4] = [this.y4, this.y1];
    [this.x2, this.x3] = [this.x3, this.x2];
    [this.y2, this.y3] = [this.y3, this.y2];
  }
  
  isHorizontal(){
    return this.y2 === this.y3
  }
  isVertical(){
    return !this.isHorizontal()
  }
  isLeft(){
    return this.isVertical() && this.x1 < this.x2;
  }
  isRight(){
    return this.isVertical() && this.x1 >= this.x2;
  }
  isTop(){
    return this.isHorizontal() && this.y1 < this.y2;
  }
  isBottom(){
    return this.isHorizontal() && this.y1 >= this.y2;
  }
  
  orient(){
    return this.isBottom() || this.isRight() ? -1 : 1;
  }
  
}

class Pocket {
  constructor(x, y, d){
    this.x = x;
    this.y = y;
    this.d = d;
  }  
}

class Ball {
  
  constructor(id, x, y, d, colour, label, vx=0, vy=0, deceleration=0.99, stopThreshold=0.01){
    this.id = id;
    this.x = x;
    this.y = y;
    this.d = d;
    this.colour = colour;
    this.label = label;
    this.vx = 0;
    this.vy = 0;
    this.deceleration = deceleration;
    this.stopThreshold = stopThreshold;
    this.onPocket = () => {}
  }
  
  move(){
    if(this.isStopped()) return false;
    this.x += this.vx;
    this.y += this.vy;
    this.vx *= this.deceleration;
    this.vy *= this.deceleration;
    if(this.speed() < this.stopThreshold){
      this.vx = 0;
      this.vy = 0;
      console.log("stopped")
    }
    return true;
  }
  
  speed(){
    return Math.sqrt(this.vx*this.vx + this.vy*this.vy);
  }
  
  isStopped(){
    return this.vx === 0 && this.vy === 0;
  }
  
  paint(){
    fill(this.colour.r, this.colour.g, this.colour.b);
    circle(this.x, this.y, this.d);
  }
  
  strike(vx, vy){
    this.vx = vx;
    this.vy = vy;
  }
  
  ballCollisions(balls){
    for(const ball of balls){
      if(this.isBallCollision(ball)){
        this.doBallCollision(ball);
      }
    }
  }
  
  pocketCollisions(pockets){
    for(const pocket of pockets){
      if(this.isPocketCollision(pocket)){
        this.doPocketCollision(pocket);
      }
    }
  }
  
  cushionCollisions(cushions){
    for(const cushion of cushions){
      const collision = this.isCushionCollision(cushion);
      if(collision.isCollision()){ 
        this.doCushionCollision(cushion, collision);
      }
    }
  }
  
  // detection collisions is easier that calculating the outcome, 
  // which needs to take into account the angle at which the things collided
  
  isBallCollision(ball){
    if(ball.id == this.id) return false; // it's this ball
    
    // middles of balls less that ball diameter away, though technically should be sum of radii!
    const d = distance(ball.x, ball.y, this.x, this.y);
    return d  <= this.d/2 + ball.d/2;
  }
  
  isPocketCollision(pocket){
    // middle of ball inside pocket, ie, distance between centres < pocket radius
    return distance(pocket.x, pocket.y, this.x, this.y) < this.d/2;
  }
  
  isCushionCollision(cushion){
    // maybe here we should return 
    // 0 for no collision,
    // 1 for flatside collision with x-reflection
    // 2 for flatside collision with y-reflection
    // 3 for x=y reflection
    // 4 for x=-y reflection
    // 5 for corner 1 collision
    // 6 for corner 2 collision
    
    // need to detect if it's on the flat-side or on a pocket side
    // or even if it's on the corner, which is different!
    // on the corner will be bouncing of like it was a ball
    
    // detect isCorner by whether the corner is inside the ball...
    if(distance(this.x, this.y, cushion.x2, cushion.y2) < this.d/2){
      return new Collision(CollisionType.CORNER_1, 0); // the overlap is complicated here, so just log zero for now
    }
    if(distance(this.x, this.y, cushion.x3, cushion.y3) < this.d/2){
      return new Collision(CollisionType.CORNER_2, 0);
    }
    
    // should do each side individually...
    // but also can do general check if any match
    
    const corner = this.isCornerCollision(cushion);
    if(corner > 0) return corner;
    
    if(cushion.isTop()){
      const collision = this.isTopCollision(cushion);
      if(collision.isCollision()) return collision;
    }
     
    if(cushion.isBottom()){
      const collision = this.isBottomCollision(cushion);
      if(collision.isCollision()) return collision;
    }
    
    if(cushion.isLeft()){
      const collision = this.isLeftCollision(cushion);
      if(collision.isCollision()) return collision;
    }
     
    if(cushion.isRight()){
      const collision = this.isRightCollision(cushion);
      if(collision.isCollision()) return collision;
    }
    
    return NO_COLLISION;
  }
  
  isCornerCollision(cushion){
    // on the first corner
    const d1 = this.d/2 - distance(this.x, this.y, cushion.x2, cushion.y2);
    if(d1 > 0) return new Collision(CollisionType.CORNER_1, d1);
    // on the second corner
    const d2 = this.d/2 - distance(this.x, this.y, cushion.x3, cushion.y3);
    if(d2 > 0) return new Collision(CollisionType.CORNER_2, d2);
    // else no corner collision for this cushion
    return NO_COLLISION;
  }
    
  isTopCollision(cushion){
    const overlap = - (this.y - this.d/2 - cushion.y2);
    if(overlap < 0) return NO_COLLISION; // too low
    if(this.x + this.d/2 < cushion.x4) return NO_COLLISION; // too left
    if(this.x - this.d/2 > cushion.x1) return NO_COLLISION; // too right
    
    // on the flat
    if(cushion.x3 < this.x && this.x < cushion.x2){
      return new Collision(CollisionType.Y_REFLECTION, overlap);
    }
    
    // on positive edge
    const edge12 = this.isAboveEdge12(cushion);
    if(edge12 !== 0) return new Collision(CollisionType.MINUS_XY_REFLECTION, edge12);
    
    // on negative edge
    const edge34 = this.isAboveEdge34(cushion);
    if(edge34 !== 0) return new Collision(CollisionType.XY_REFLECTION, edge34);
    
    return NO_COLLISION; // edge cases if touching but not past
  }
  
  // todo: continue refactoring below to return Collision objects.
  // todo: implement isCollision
  // todo: consume collision objects instead of checking t/f in other places
  
  isBottomCollision(cushion){
    const overlap = this.y + this.d/2 - cushion.y2;
    if(overlap < 0) return NO_COLLISION; // too low
    if(this.x - this.d/2 > cushion.x4) return NO_COLLISION; // too left
    if(this.x - this.d/2 < cushion.x1) return NO_COLLISION; // too right
    
    if(cushion.x2 < this.x && this.x < cushion.x3) return new Collision(CollisionType.Y_REFLECTION, overlap);
    
    // on positive edge
    const edge12 = this.isBelowEdge12(cushion);
    if(edge12 !== 0) return new Collision(CollisionType.MINUS_XY_REFLECTION, edge12);
    
    // on negative edge
    const edge34 = this.isBelowEdge34(cushion);
    if(edge34 !== 0) return new Collision(CollisionType.XY_REFLECTION, edge34);
    
    return NO_COLLISION; // edge cases if touching but not past
  }
  
  isLeftCollision(cushion){
    const overlap = -(this.x - this.d/2 - cushion.x2);
    if(overlap < 0) return NO_COLLISION; // too right
    if(this.y + this.d/2 < cushion.y1) return NO_COLLISION; // too high
    if(this.y - this.d/2 > cushion.y4) return NO_COLLISION; // too right
    
    if(cushion.y2 < this.y && this.y < cushion.y3) return new Collision(CollisionType.X_REFLECTION, overlap);
    
    // on positive edge
    const edge34 = this.isAboveEdge34(cushion);
    if(edge34 !== 0) return newCollision(CollisionType.MINUS_XY_REFLECTION, edge34);
    
    // on negative edge
    const edge12 = this.isBelowEdge12(cushion);
    if(edge12 !== 0) return new Collision(CollisionType.XY_REFLECTION, edge12);
    
    return NO_COLLISION; // edge cases if touching but not past
  }
  
  isRightCollision(cushion){
    const overlap = this.x + this.d/2 - cushion.x2
    if(overlap < 0) return NO_COLLISION; // too right
    if(this.y - this.d/2 > cushion.y1) return NO_COLLISION; // too high
    if(this.y - this.d/2 < cushion.y4) return NO_COLLISION; // too right
    
    if(cushion.y3 < this.y && this.y < cushion.y2) return new Collision(CollisionType.X_REFLECTION, overlap);
    
    // on positive edge
    const edge34 = this.isBelowEdge34(cushion);
    if(edge34 !== 0) return new Collision(CollisionType.MINUS_XY_REFLECTION, edge34);
    
    // on negative edge
    const edge12 = this.isAboveEdge12(cushion);
    if(edge12) return new Collision(CollisionType.XY_REFLECTION, edge12);
    
    return NO_COLLISION; // edge cases if touching but not past
  }
  
  isAboveEdge12(cushion){
    return this.isAbove(cushion.x1, cushion.y1, cushion.x2, cushion.y2)
  }
  
  isAboveEdge34(cushion){
    return this.isAbove(cushion.x3, cushion.y3, cushion.x4, cushion.y4)
  }
  
  isBelowEdge12(cushion){
    return this.isBelow(cushion.x1, cushion.y1, cushion.x2, cushion.y2)
  }
  
  isBelowEdge34(cushion){
    return this.isBelow(cushion.x3, cushion.y3, cushion.x4, cushion.y4)
  }
  
  isAbove(x1, y1, x2, y2){ // todo: consider storing m and c in the object?
    const m = (y2-y1)/(x2-x1); // we're guaranteed that these are different rn
    const c = y1-m*x1;
    // now we have the equation of the line... is the whole ball above it? assuming (+/-)x=y here
    const howAbove = this.y - this.d/Math.sqrt(2) - m * this.x + c;
    return howAbove > 0 ? howAbove : 0;
  }
  
  isBelow(x1, y1, x2, y2){ // todo: consider storing m and c in the object?
    const m = (y2-y1)/(x2-x1); // we're guaranteed that these are different rn
    const c = y1-m*x1;
    // now we have the equation of the line... is the whole ball above it? assuming (+/-)x=y here
    const howBelow = m * this.x + c - this.y + this.d/Math.sqrt(2);
    return howBelow > 0 ? howBelow : 0;
  }
  
  //
  
  doBallCollision(ball){
    console.log(`${this.label} collided with ${ball.label}`)
    
    this.correctPositions(ball);
    
    // find out angle between balls
    const vBalls = new Vector(ball.x - this.x, ball.y - this.y);
    var angle = vBalls.angle();
    
    // rotate velocities so they're relative to the angle between the balls
    var vThis = new Vector(this.vx, this.vy);
    var vBall = new Vector(ball.vx, ball.vy);
    
    //console.log(vThis.x, vThis)
    
    vThis.rotate(-angle);
    vBall.rotate(-angle);
    
    // transfer the main components between the balls - a reflection with transfer of momentum
    [vThis.x, vBall.x] = [vBall.x, vThis.x];
    
    // rotate velocities back again
    vThis.rotate(angle);
    vBall.rotate(angle);
    
    // and set them...
    this.vx = vThis.x;
    this.vy = vThis.y;
    ball.vx = vBall.x;
    ball.vy = vBall.y;
  }
  
  correctPositions(ball){
    // todo: make this smarter?
    const dx = ball.x - this.x;
    const dy = ball.y - this.y;
    const v = new Vector(dx, dy);
    const a = v.angle();
    const d = v.magnitude();
    const e = d - ball.d/2 - this.d/2; // too far inside
    const p = e/d; // what proportion of the distance do we need to move?
    ball.x -= dx*p;
    this.x += dx*p;
    ball.y -= dy*p;
    this.y += dy*p;
  }
  
  doPocketCollision(){
    // todo: animation that makes the ball disappear
    // todo: 
    console.log(`${this.label} was pocketed`)
    this.onPocket(); // which needs to be overriden by Table.
  }
  
  doCushionCollision(cushion, collision){
    this.correctCushionPosition(cushion, collision);
    
    console.log(`${this.label} ball ${this.id} had collision with ${cushion.label} cushion ${CollisionTypeName[collision.type]} ${collision.overlap}  `)
    if(collision.type === CollisionType.XY_REFLECTION){
      [this.vx, this.vy] = [this.vy, this.vx];
      return;
    }
    if(collision.type === CollisionType.MINUS_XY_REFLECTION){
      [this.vx, this.vy] = [-this.vy, -this.vx];
      return;
    }
    if(collision.type === CollisionType.X_REFLECTION){
      this.vx *= -1;
      return;
    }
    if(collision.type === CollisionType.Y_REFLECTION){
      this.vy *= -1;
      return;
    }
    
    // TODO: corner correction and collision
    
  }
  correctCushionPosition(cushion, collision){
    if(!collision.isCollision()) return;
    if(collision.type === CollisionType.CORNER_1 || collision.type === CollisionType.CORNER_2) return; // don't handle those here!
    
    if(cushion.isTop()){
      this.y += 2*collision.overlap;
      return;
    }
    if(cushion.isBottom()){
      this.y -= 2*collision.overlap;
      return;
    }
    if(cushion.isLeft()){
      this.x += 2*collision.overlap;
      return;
    }
    if(cushion.isRight()){
      this.x -= 2*collision.overlap;
      return;
    }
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
    this.cushions = [];
    this.pockets = [];
    
    this.moving = false;
    
    this.onAllBallsStopped = () => {}
    this.onStartedMoving = () => {}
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
    

  }
  
  setCushions(){
    var cushionShift = this.pocketDiameter/3.5;
    
    const left = 
      new Cushion(-this.cushionWidth, cushionShift,
          0, this.cushionWidth+cushionShift,
          0, this.tableWidth-this.cushionWidth-cushionShift,
          -this.cushionWidth, this.tableWidth-cushionShift, "left");

    const right = 
      new Cushion(this.tableLength+this.cushionWidth, cushionShift,
          this.tableLength, this.cushionWidth+cushionShift,
          this.tableLength, this.tableWidth-this.cushionWidth-cushionShift,
          this.tableLength+this.cushionWidth, this.tableWidth-cushionShift, "right");
          
    // it's easier to read like this, but the points are anticlockwise, so...      
    right.reversePoints();  
          
    const topLeft =
      new Cushion(cushionShift, -this.cushionWidth, 
          this.cushionWidth+cushionShift, 0,
          this.tableLength/2-this.cushionWidth-this.pocketDiameter/2, 0,
          this.tableLength/2-this.pocketDiameter/2, -this.cushionWidth, "top-left");
    topLeft.reversePoints();
          
    const topRight = 
      new Cushion(this.tableLength-cushionShift, -this.cushionWidth, 
          this.tableLength-this.cushionWidth-cushionShift, 0,
          this.tableLength/2+this.cushionWidth+this.pocketDiameter/2, 0,
          this.tableLength/2+this.pocketDiameter/2, -this.cushionWidth, "top-right");

    const bottomLeft = 
      new Cushion(cushionShift, this.tableWidth+this.cushionWidth, 
          this.cushionWidth+cushionShift, this.tableWidth,
          this.tableLength/2-this.cushionWidth-this.pocketDiameter/2, this.tableWidth,
          this.tableLength/2-this.pocketDiameter/2, this.tableWidth+this.cushionWidth, "bottom-left");
      
    const bottomRight =
      new Cushion(this.tableLength-cushionShift, this.tableWidth+this.cushionWidth, 
          this.tableLength-this.cushionWidth-cushionShift, this.tableWidth,
          this.tableLength/2+this.cushionWidth+this.pocketDiameter/2, this.tableWidth,
          this.tableLength/2+this.pocketDiameter/2, this.tableWidth+this.cushionWidth, "bottom-right");
    bottomRight.reversePoints();
    
    this.cushions = [left, right, topLeft, topRight, bottomLeft, bottomRight];
  }
  
  drawCushions(){
    this.fill(this.cushionColour)
    for(const c of this.cushions){
      quad(c.x1, c.y1, c.x2, c.y2, c.x3, c.y3, c.x4, c.y4);
    }
  }
  
  setPockets(){
    this.pockets = [
      new Pocket(0, 0, this.pocketDiameter),
      new Pocket(this.tableLength/2, -this.cushionWidth, this.pocketDiameter),
      new Pocket(this.tableLength, 0, this.pocketDiameter),
      new Pocket(0, this.tableWidth, this.pocketDiameter),
      new Pocket(this.tableLength/2, this.tableWidth+this.cushionWidth, this.pocketDiameter),
      new Pocket(this.tableLength, this.tableWidth, this.pocketDiameter)
    ];
  }
  
  drawPockets(){
    this.fill(this.holeColour); // black
    for(const p of this.pockets){
      circle(p.x, p.y, p.d);
    }
  }
  
  setStartingPoolBalls(){
    // todo: generate the definitions for balls at the start of a pool game

    // balls
    // for pool, the black ball goes on the spot
    // the other balls are in rows, sqrt(3/2) of a diameter away from each other
    const row = this.ballDiameter * Math.sqrt(3)/2;
    
    var id = 0;
    
    this.balls = [new Ball(
      ++id,
      this.dLine, 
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
        this.balls.push(new Ball(++id, ballX, ballY-j*this.ballDiameter, this.ballDiameter, colour, label))
      }

      ballY += this.ballDiameter/2;
      ballX += row;
    }
  }
  
  setStartingSnookerBalls(){
    const row = this.ballDiameter * Math.sqrt(3)/2;
    
    var id = 0;
    
    this.balls = [new Ball(
      ++id, 
      this.dLine-2, 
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
        this.balls.push(new Ball(++id, ballX, ballY-j*this.ballDiameter, this.ballDiameter, colour, label))
      }

      ballY += this.ballDiameter/2;
      ballX += row;
    }
  
    this.balls.push(new Ball(++id, this.spotX, this.spotY, this.ballDiameter, this.pinkBallColour, 'pink'));
    this.balls.push(new Ball(++id, this.blackSpotX, this.spotY, this.ballDiameter, this.blackBallColour, 'black'));
    this.balls.push(new Ball(++id, this.blueSpotX, this.spotY, this.ballDiameter, this.blueBallColour, 'blue'));
    this.balls.push(new Ball(++id, this.dLine, this.dSize, this.ballDiameter, this.greenBallColour, 'green'));
    this.balls.push(new Ball(++id, this.dLine, this.spotY, this.ballDiameter, this.brownBallColour, 'brown'));
    this.balls.push(new Ball(++id, this.dLine, this.dSize*2, this.ballDiameter, this.yellowBallColour, 'yellow'));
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
    var n = 0;
    for(const ball of this.balls){
      if(ball.move()){
        ball.pocketCollisions(this.pockets);
        ball.cushionCollisions(this.cushions);
        ball.ballCollisions(this.balls);
        n++;
      }
    }
    if(this.moving && n === 0){
      this.moving = false;
      this.onAllBallsStopped();
    }
    else if(n !== 0 && ! this.moving){
      this.moving = true;
      this.onStartedMoving();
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

  // lets do an 12' snooker table with 1 inch = 8 pixels...
  table = new Table(12*12, 8);
  totalSize = table.getTotalSize();
  translation = table.getTranslation();

  // the canvas needs to fit the table plus the cushions and rails on both sides...
  createCanvas(totalSize.width, totalSize.height);
  
  // first, we'll translate the coordinate system, so we keep the inside part of our table starting at zero...
  translate(translation.x, translation.y);
  
  // we won't use any outlines for our shapes...
  strokeWeight(0)
  
  table.drawBase();
  
  table.setCushions();
  table.setPockets();
  
  //table.setStartingPoolBalls();
  table.setStartingSnookerBalls();
  
  table.onAllBallsStopped = () => {console.log("all stopped")}
  table.startedMoving = () => {console.log("startedMoving")} // eventually use these to enable/disable controls
  
  table.strikeCue(PI/5, 1);
}

function draw() {
  translate(translation.x, translation.y);
  
  table.drawTable();
  table.drawCushions();
  table.drawPockets();
  
  table.drawBalls();
  
  
  table.moveBalls();
  
}
