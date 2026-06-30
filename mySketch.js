// Interactive Grid (with Laplacian Smoothing)

const cols = 20;
const rows = 20;
const points = [];
const grid = [];
const spacing = 32;
const stiffness = 0.2;
const damping = 0.8;

const mouseDist = 240;
const mouseStrength = 0.1;

let tex;
const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

class Point {
  constructor(x, y, i, j) {
    this.pos = createVector(x, y);
    this.origin = createVector(x, y);
    this.vel = createVector(0, 0);
    this.fixed = (i === 0 && j === 0) || (i === cols && j === 0) || (i === 0 && j === rows) || (i === cols && j === rows);
    this.neighbors = [];
  }

  addNeighbor(p) {
    this.neighbors.push(p);
  }

  update(mouseVec) {
    if (this.fixed) return;
    
    const d = p5.Vector.dist(mouseVec, this.pos);
    if (d < mouseDist && d > 0) {
      const push = p5.Vector.sub(this.pos, mouseVec).normalize().mult((mouseDist - d) * mouseStrength);
      this.vel.add(push);
    }
  }

  applyForces() {
    if (this.fixed) return;

    let avgPos = createVector(0, 0);
    this.neighbors.forEach(n => avgPos.add(n.pos));
    avgPos.div(this.neighbors.length);

    this.vel.add(p5.Vector.sub(avgPos, this.pos).mult(stiffness));
    this.vel.add(p5.Vector.sub(this.origin, this.pos).mult(0.02));
    this.vel.mult(damping);
    this.pos.add(this.vel);
  }
}

class Cell {
  constructor(i, j, p1, p2, p3, p4) {
    this.i = i;
    this.j = j;
    this.p1 = p1;
    this.p2 = p2;
    this.p3 = p3;
    this.p4 = p4;

    this.charIdx = floor(random(chars.length));
    this.u1 = this.charIdx / chars.length;
    this.u2 = (this.charIdx + 1) / chars.length;
  }

  draw() {
    beginShape(QUADS);
    vertex(this.p1.pos.x, this.p1.pos.y, 0, this.u1, 0);
    vertex(this.p2.pos.x, this.p2.pos.y, 0, this.u2, 0);
    vertex(this.p3.pos.x, this.p3.pos.y, 0, this.u2, 1);
    vertex(this.p4.pos.x, this.p4.pos.y, 0, this.u1, 1);
    endShape();
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);

  tex = createGraphics(spacing * chars.length, spacing);
  tex.background(0, 0);
  tex.fill(255);
  tex.textAlign(CENTER, CENTER);
  tex.textStyle(BOLD);
  tex.textSize(spacing * 1);
  for (let i = 0; i < chars.length; i++) {
    tex.text(chars[i], i * spacing + spacing / 2, spacing / 2);
  }

  const totalW = cols * spacing;
  const totalH = rows * spacing;
  for (let i = 0; i <= cols; i++) {
    points[i] = [];
    for (let j = 0; j <= rows; j++) {
      points[i][j] = new Point(i * spacing - totalW / 2, j * spacing - totalH / 2, i, j);
    }
  }

  for (let i = 0; i <= cols; i++) {
    for (let j = 0; j <= rows; j++) {
      const p = points[i][j];
      if (i > 0) p.addNeighbor(points[i - 1][j]);
      if (i < cols) p.addNeighbor(points[i + 1][j]);
      if (j > 0) p.addNeighbor(points[i][j - 1]);
      if (j < rows) p.addNeighbor(points[i][j + 1]);
    }
  }

  for (let i = 0; i < cols; i++) {
    grid[i] = [];
    for (let j = 0; j < rows; j++) {
      grid[i][j] = new Cell(i, j, points[i][j], points[i + 1][j], points[i + 1][j + 1], points[i][j + 1]);
    }
  }
}

function draw() {
  background(0);
  const mouseVec = createVector(mouseX - width / 2, mouseY - height / 2);

  const substeps = 1;
  for (let n = 0; n < substeps; n++) {
    for (let i = 0; i <= cols; i++) {
      for (let j = 0; j <= rows; j++) {
        const p = points[i][j];
        p.update(mouseVec);
        p.applyForces();
      }
    }
  }

  noStroke();
  texture(tex);
  textureMode(NORMAL);
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      grid[i][j].draw();
    }
  }
}